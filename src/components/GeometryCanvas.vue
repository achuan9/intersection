<template>
  <div class="geometry-canvas-container">

    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 左侧控制面板 -->
      <el-card class="control-panel" shadow="hover">
        <template #header>
          <div class="panel-header">
            <el-icon class="panel-icon" color="#67C23A"><Setting /></el-icon>
            <span>路口参数配置</span>
          </div>
        </template>
        
        <div class="control-content">
          <IntersectionParamConfig 
            :params="params"
            :show-controls="showControls"
          />
        </div>
      </el-card>

      <!-- 右侧绘制区域 -->
      <el-card class="canvas-area" shadow="hover">
        <template #header>
          <div class="canvas-header">
            <el-icon class="canvas-icon" color="#E6A23C"><Monitor /></el-icon>
            <span>可视化绘制</span>
            <div class="canvas-controls">
              <el-button-group>
                <el-button size="small" @click="resetView" :icon="Refresh">重置视图</el-button>
                <el-button size="small" @click="downloadImage" :icon="Download">导出图片</el-button>
              </el-button-group>
            </div>
          </div>
        </template>

        <!-- 绘制画布 -->
        <div class="canvas-container">
          <canvas 
            ref="canvasRef"
            width="1600"
            height="900"
            @wheel="handleWheel"
            class="main-canvas"
          ></canvas>
          
          <!-- 画布信息 -->
          <div class="canvas-info">
            <el-text type="info" size="small">
              缩放: {{ zoomLevel.toFixed(1) }}x | 
              画布: 1600×900 | 
              自适应显示 | 中心: (0, 0)
            </el-text>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 状态栏 -->
    <el-card class="status-bar" shadow="never">
      <div class="status-content">
        <el-space>
          <el-tag :type="isRendered ? 'success' : 'warning'" effect="plain">
            <el-icon><EditPen /></el-icon>
            {{ isRendered ? '已渲染' : '未渲染' }}
          </el-tag>
          <el-text type="info" size="small">
            渲染时间: {{ renderTime }}ms | 
            渲染次数: {{ renderCount }}
          </el-text>
        </el-space>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick, watch } from 'vue'
import {
  EditPen,
  Setting,
  Monitor,
  Refresh,
  Download
} from '@element-plus/icons-vue'
import {
  IntersectionGeometry,
  type IntersectionParams,
  type IntersectionOutput
} from '../core/IntersectionGeometry'
import IntersectionParamConfig from './IntersectionParamConfig.vue'

// 组件引用
const canvasRef = ref<HTMLCanvasElement | null>(null)

// 参数配置
const params = reactive<IntersectionParams>({
  roadCount: 4,
  laneWidth: 3.5,
  roadLength: 50,
  intersectionRadius: 15,
  dividerWidth: 0.15,
  pixelScale: 8
})

// 显示控制
const showControls = reactive({
  center: true,
  laneRectangles: true,
  crosswalkPoints: true,
  coordinates: false
  // 移除了 showLeftPoints、showRightPoints 和 showStopLinePoints 选项
})

// 渲染状态
const renderTime = ref(0)
const renderCount = ref(0)
const isRendered = ref(false)
const zoomLevel = ref(1)

// 几何计算器实例
const geometry = new IntersectionGeometry()

// 当前渲染的数据
let currentData: IntersectionOutput | null = null

// 初始化画布
onMounted(() => {
  generateAndRender()
})

// 监听参数变化
watch(() => [
  params.roadCount,
  params.laneWidth,
  params.roadLength,
  params.intersectionRadius,
  params.dividerWidth,
  params.pixelScale,
  ...Object.values(showControls)
], () => {
  generateAndRender()
}, { deep: true })

// 生成并渲染
const generateAndRender = () => {
  if (!geometry || !canvasRef.value) return

  const startTime = performance.now()

  try {
    // 生成几何数据
    const data = geometry.generate({
      roadCount: params.roadCount,
      laneWidth: params.laneWidth,
      roadLength: params.roadLength,
      intersectionRadius: params.intersectionRadius,
      dividerWidth: params.dividerWidth,
      pixelScale: params.pixelScale
    })

    currentData = data

    // 渲染画布
    renderCanvas()

    const endTime = performance.now()
    renderTime.value = parseFloat((endTime - startTime).toFixed(2))
    renderCount.value++
    isRendered.value = true

  } catch (error) {
    console.error('渲染错误:', error)
    isRendered.value = false
  }
}

// 渲染画布 - 使用 demo.html 中的完整逻辑
const renderCanvas = () => {
  if (!canvasRef.value || !currentData) return

  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const { width, height } = canvas
  const laneWidth = params.laneWidth
  const roadLength = params.roadLength
  const intersectionRadius = params.intersectionRadius

  // 计算车道总宽度（进口道3条车道 + 出口道3条车道）
  const totalLaneWidth = laneWidth * 6 // 6条车道

  // 计算实际需要显示的最大范围
  const maxHorizontalRange = totalLaneWidth / 2
  const maxVerticalRange = roadLength + intersectionRadius
  const maxRange = Math.max(maxHorizontalRange, maxVerticalRange)

  // 计算缩放因子，让栅格和路口元素撑满画布
  const canvasMargin = 0.95 // 增加利用率，从0.8提升到0.95
  const scale = (Math.min(width, height) * canvasMargin) / 2 / maxRange

  // 清空画布
  ctx.clearRect(0, 0, width, height)

  // 将原点移动到画布中心
  ctx.save()
  ctx.translate(width / 2, height / 2)

  // 绘制栅格 - 扩大栅格范围，让其撑满画布
  drawGrid(ctx, maxRange * 1.3, scale)

  // 使用几何数据（米单位）进行绘制
  const geometryData = currentData.geometry

  // 绘制车道矩形
  drawLaneRectangles(ctx, geometryData, scale, laneWidth)

  // 绘制点位（根据控制面板设置）
  drawPoints(ctx, geometryData, scale)

  ctx.restore()
}

// 绘制车道矩形 - 使用 demo.html 中的完整实现
const drawLaneRectangles = (ctx: CanvasRenderingContext2D, data: any, scale: number, laneWidth: number) => {
  if (!showControls.laneRectangles) return

  const dividerWidth = params.dividerWidth
  const roads = data.roads || []

// 为每条道路绘制车道矩形
roads.forEach((road: any) => {
    // 计算道路方向向量和垂直向量
    const dx = Math.cos(road.angle)
    const dy = Math.sin(road.angle)
    const nx = -dy // 法向量（垂直向左）
    const ny = dx

    // 计算车道布局
    const laneCount = 3 // 每条道路3条车道
    const laneWidth_total = laneWidth * laneCount

    // 计算分割点距离路口中心
    const divisionDistance = params.roadLength * 0.3

  // 车道位置计算（基于道路中线镜像对称）
  const halfDividerWidth = dividerWidth / 2

  // 进口道位置范围（道路法向量左侧）
  const importStartOffset = -(halfDividerWidth + laneWidth_total)

  // 出口道位置范围（道路法向量右侧）
  const exportEndOffset = halfDividerWidth + laneWidth_total

    // 绘制进口道车道矩形（3条车道）- 中线左侧
    for (let i = 0; i < laneCount; i++) {
      const laneStartOffset = importStartOffset + i * laneWidth
      const laneEndOffset = importStartOffset + (i + 1) * laneWidth

      // 车道矩形的四个顶点
      const p1 = {
        x: dx * divisionDistance + nx * laneStartOffset,
        y: dy * divisionDistance + ny * laneStartOffset,
      }
      const p2 = {
        x: dx * params.roadLength + nx * laneStartOffset,
        y: dy * params.roadLength + ny * laneStartOffset,
      }
      const p3 = {
        x: dx * params.roadLength + nx * laneEndOffset,
        y: dy * params.roadLength + ny * laneEndOffset,
      }
      const p4 = {
        x: dx * divisionDistance + nx * laneEndOffset,
        y: dy * divisionDistance + ny * laneEndOffset,
      }

      // 绘制车道矩形
      ctx.beginPath()
      ctx.moveTo(p1.x * scale, p1.y * scale)
      ctx.lineTo(p2.x * scale, p2.y * scale)
      ctx.lineTo(p3.x * scale, p3.y * scale)
      ctx.lineTo(p4.x * scale, p4.y * scale)
      ctx.closePath()

      // 设置车道颜色（进口道 - 绿色）
      ctx.fillStyle = `rgba(46, 204, 113, 0.3)`
      ctx.fill()
      ctx.strokeStyle = '#2ecc71'
      ctx.lineWidth = 1
      ctx.stroke()

      // 添加车道标签
      const centerX = (p1.x + p2.x + p3.x + p4.x) / 4
      const centerY = (p1.y + p2.y + p3.y + p4.y) / 4
      ctx.fillStyle = '#333'
      ctx.font = '10px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(`进口道${i + 1}`, centerX * scale, centerY * scale)
    }

    // 绘制出口道车道矩形（3条车道）- 中线右侧
    for (let i = 0; i < laneCount; i++) {
      const laneStartOffset = exportEndOffset - (i + 1) * laneWidth
      const laneEndOffset = exportEndOffset - i * laneWidth

      // 车道矩形的四个顶点
      const p1 = {
        x: dx * divisionDistance + nx * laneStartOffset,
        y: dy * divisionDistance + ny * laneStartOffset,
      }
      const p2 = {
        x: dx * params.roadLength + nx * laneStartOffset,
        y: dy * params.roadLength + ny * laneStartOffset,
      }
      const p3 = {
        x: dx * params.roadLength + nx * laneEndOffset,
        y: dy * params.roadLength + ny * laneEndOffset,
      }
      const p4 = {
        x: dx * divisionDistance + nx * laneEndOffset,
        y: dy * divisionDistance + ny * laneEndOffset,
      }

      // 绘制车道矩形
      ctx.beginPath()
      ctx.moveTo(p1.x * scale, p1.y * scale)
      ctx.lineTo(p2.x * scale, p2.y * scale)
      ctx.lineTo(p3.x * scale, p3.y * scale)
      ctx.lineTo(p4.x * scale, p4.y * scale)
      ctx.closePath()

      // 设置车道颜色（出口道 - 橙色）
      ctx.fillStyle = `rgba(230, 126, 34, 0.3)`
      ctx.fill()
      ctx.strokeStyle = '#e67e22'
      ctx.lineWidth = 1
      ctx.stroke()

      // 添加车道标签
      const centerX = (p1.x + p2.x + p3.x + p4.x) / 4
      const centerY = (p1.y + p2.y + p3.y + p4.y) / 4
      ctx.fillStyle = '#333'
      ctx.font = '10px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(`出口道${i + 1}`, centerX * scale, centerY * scale)
    }
  })
}

// 绘制点位（根据控制面板设置）- 移除进口道、出口道点位和停止线端点
const drawPoints = (ctx: CanvasRenderingContext2D, data: any, scale: number) => {
  // 确保数据结构兼容性
  const center = data.center || { x: 0, y: 0 }
  const crosswalks = data.crosswalks || []

  // 绘制路口中心点
  if (showControls.center) {
    ctx.beginPath()
    ctx.arc(center.x * scale, center.y * scale, 8, 0, Math.PI * 2)
    ctx.fillStyle = '#e74c3c'
    ctx.fill()
    ctx.strokeStyle = '#c0392b'
    ctx.lineWidth = 2
    ctx.stroke()

    if (showControls.coordinates) {
      ctx.fillStyle = '#333'
      ctx.font = '12px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(
        `中心 (${center.x}, ${center.y})`,
        center.x * scale,
        center.y * scale - 15,
      )
    }
  }

  // 移除道路8个关键点位的绘制
  // 移除停止线端点绘制

  // 绘制人行横道顶点
  if (showControls.crosswalkPoints) {
    crosswalks.forEach((crosswalk: any, index: number) => {
      crosswalk.vertices.forEach((vertex: any, vertexIndex: number) => {
        ctx.beginPath()
        ctx.arc(vertex.x * scale, vertex.y * scale, 3, 0, Math.PI * 2)
        ctx.fillStyle = '#7f8c8d'
        ctx.fill()

        if (showControls.coordinates) {
          ctx.fillStyle = '#333'
          ctx.font = '8px Arial'
          ctx.textAlign = 'center'
          ctx.fillText(
            `人行道${index}-${vertexIndex}`,
            vertex.x * scale,
            vertex.y * scale - 8,
          )
          ctx.fillText(
            `(${vertex.x}, ${vertex.y})`,
            vertex.x * scale,
            vertex.y * scale + 12,
          )
        }
      })
    })
  }
}

// 绘制栅格 - 使用 demo.html 中的完整实现
const drawGrid = (ctx: CanvasRenderingContext2D, maxRange: number, scale: number) => {
  const gridSize = 5 // 优化栅格间距，从10米改为5米，让栅格更密集撑满画布

  ctx.strokeStyle = '#e0e0e0'
  ctx.lineWidth = 0.5

  // 绘制垂直线
  for (let x = -maxRange; x <= maxRange; x += gridSize) {
    ctx.beginPath()
    ctx.moveTo(x * scale, -maxRange * scale)
    ctx.lineTo(x * scale, maxRange * scale)
    ctx.stroke()
  }

  // 绘制水平线
  for (let y = -maxRange; y <= maxRange; y += gridSize) {
    ctx.beginPath()
    ctx.moveTo(-maxRange * scale, y * scale)
    ctx.lineTo(maxRange * scale, y * scale)
    ctx.stroke()
  }

  // 绘制坐标轴
  ctx.strokeStyle = '#999'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(-maxRange * scale, 0)
  ctx.lineTo(maxRange * scale, 0)
  ctx.moveTo(0, -maxRange * scale)
  ctx.lineTo(0, maxRange * scale)
  ctx.stroke()

  // 绘制坐标轴标签
  ctx.fillStyle = '#666'
  ctx.font = '10px Arial'
  ctx.textAlign = 'center'

  // X轴标签
  for (let x = -maxRange; x <= maxRange; x += gridSize * 2) {
    if (x !== 0) {
      ctx.fillText(x.toString(), x * scale, -5)
    }
  }

  // Y轴标签
  ctx.textAlign = 'right'
  for (let y = -maxRange; y <= maxRange; y += gridSize * 2) {
    if (y !== 0) {
      ctx.fillText(y.toString(), -5, y * scale + 3)
    }
  }
}

// 重置视图
const resetView = () => {
  zoomLevel.value = 1
  generateAndRender()
}

// 导出图片
const downloadImage = () => {
  if (!canvasRef.value) return
  
  const link = document.createElement('a')
  link.download = `intersection-geometry-${Date.now()}.png`
  link.href = canvasRef.value.toDataURL()
  link.click()
}

// 鼠标滚轮缩放
const handleWheel = (event: WheelEvent) => {
  event.preventDefault()
  const delta = event.deltaY > 0 ? 0.9 : 1.1
  const newZoom = zoomLevel.value * delta
  zoomLevel.value = Math.max(0.1, Math.min(newZoom, 5))
  
  nextTick(() => {
    renderCanvas()
  })
}
</script>

<style scoped>
.geometry-canvas-container {
  min-height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.main-content {
  display: grid;
  grid-template-columns: 360px 1fr;
  gap: 24px;
  flex: 1;
  min-height: 0;
}

.control-panel {
  height: fit-content;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.panel-icon {
  font-size: 1.2rem;
}

.control-content {
  max-height: calc(100vh - 200px);
  overflow-y: auto;
}


.canvas-area {
  min-height: calc(100vh - 160px);
  max-height: calc(100vh - 160px);
  overflow: hidden;
}

.canvas-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.canvas-header .canvas-icon {
  font-size: 1.2rem;
}

.canvas-header span {
  flex: 1;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.canvas-controls {
  margin-left: auto;
}

.canvas-container {
  position: relative;
  background: #f8f9fa;
  border-radius: 8px;
  overflow: hidden;
  text-align: center;
  width: 100%;
  height: calc(100% - 60px);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 8px;
  box-sizing: border-box;
}

.main-canvas {
  display: block;
  max-width: 100%;
  max-height: 100%;
  height: auto;
  cursor: grab;
  border-radius: 4px;
}

.main-canvas:active {
  cursor: grabbing;
}

.canvas-info {
  position: absolute;
  top: 10px;
  left: 10px;
  background: rgba(255, 255, 255, 0.9);
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 12px;
}

.status-bar {
  margin-top: auto;
}

.status-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0;
}

/* 响应式设计 */
@media (min-width: 1600px) {
  .main-content {
    grid-template-columns: 400px 1fr;
    gap: 32px;
  }
  
  .canvas-area {
    min-height: calc(100vh - 140px);
    max-height: calc(100vh - 140px);
  }
  
  .control-content {
    max-height: calc(100vh - 180px);
  }
  
  .canvas-container {
    height: calc(100% - 80px);
  }
}

@media (min-width: 1920px) {
  .main-content {
    grid-template-columns: 450px 1fr;
    gap: 36px;
  }
}

@media (max-width: 1200px) {
  .main-content {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .control-panel {
    position: static;
    top: auto;
  }
  
  .canvas-area {
    min-height: 600px;
  }
}

@media (max-width: 768px) {
  .canvas-header {
    flex-direction: column;
    gap: 10px;
    align-items: stretch;
  }
  
  .canvas-controls {
    margin-left: 0;
    justify-content: center;
  }
  
  .status-content {
    flex-direction: column;
    gap: 10px;
    text-align: center;
  }
}

/* 滚动条美化 */
.control-content::-webkit-scrollbar {
  width: 8px;
}

.control-content::-webkit-scrollbar-track {
  background: #f3f4f6;
  border-radius: 4px;
}

.control-content::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 4px;
  border: 1px solid #f3f4f6;
}

.control-content::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}
</style>