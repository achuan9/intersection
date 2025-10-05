<template>
  <div class="algorithm-demo-page">
    <div class="page-header">
      <h1 class="page-title">🧮 算法演示</h1>
      <p class="page-subtitle">核心算法原理与调试视图</p>
    </div>

    <div class="demo-container">
      <div class="demo-controls">
        <div class="controls-section">
          <h3>算法参数</h3>
          <div class="param-grid">
            <div class="param-item">
              <label>道路数量</label>
              <input type="number" v-model.number="demoParams.roadCount" min="3" max="6" />
            </div>
            <div class="param-item">
              <label>车道宽度 (米)</label>
              <input type="number" v-model.number="demoParams.laneWidth" min="2.5" max="5" step="0.1" />
            </div>
            <div class="param-item">
              <label>道路长度 (米)</label>
              <input type="number" v-model.number="demoParams.roadLength" min="20" max="80" step="5" />
            </div>
            <div class="param-item">
              <label>路口半径 (米)</label>
              <input type="number" v-model.number="demoParams.intersectionRadius" min="5" max="25" step="1" />
            </div>
          </div>
          
          <button class="btn-primary" @click="runAlgorithm">
            🚀 运行算法
          </button>
        </div>

        <div class="controls-section">
          <h3>显示选项</h3>
          <div class="visibility-controls">
            <label>
              <input type="checkbox" v-model="displayOptions.showCenter" />
              路口中心点
            </label>
            <label>
              <input type="checkbox" v-model="displayOptions.showRoadPoints" />
              道路关键点
            </label>
            <label>
              <input type="checkbox" v-model="displayOptions.showImportPoints" />
              进口道点位
            </label>
            <label>
              <input type="checkbox" v-model="displayOptions.showExportPoints" />
              出口道点位
            </label>
            <label>
              <input type="checkbox" v-model="displayOptions.showLaneRectangles" />
              车道矩形
            </label>
            <label>
              <input type="checkbox" v-model="displayOptions.showCoordinates" />
              坐标标签
            </label>
          </div>
        </div>

        <div class="controls-section">
          <h3>算法统计</h3>
          <div class="stats-grid">
            <div class="stat-item" v-if="algorithmResult">
              <span class="stat-label">计算点位:</span>
              <span class="stat-value">{{ algorithmResult.geometry.roads.length * 8 }}</span>
            </div>
            <div class="stat-item" v-if="algorithmResult">
              <span class="stat-label">道路数量:</span>
              <span class="stat-value">{{ algorithmResult.geometry.roads.length }}</span>
            </div>
            <div class="stat-item" v-if="algorithmResult">
              <span class="stat-label">坐标精度:</span>
              <span class="stat-value">2位小数</span>
            </div>
            <div class="stat-item" v-if="algorithmResult">
              <span class="stat-label">生成时间:</span>
              <span class="stat-value">{{ executionTime }}ms</span>
            </div>
          </div>
        </div>
      </div>

      <div class="demo-visualization">
        <div class="canvas-wrapper">
          <canvas 
            ref="canvasRef"
            width="600" 
            height="500"
            class="debug-canvas"
          />
          
          <div class="canvas-controls">
            <button :class="['zoom-btn', zoomLevel === 1 ? 'active' : '']" @click="setZoom(1)">
              1x
            </button>
            <button :class="['zoom-btn', zoomLevel === 1.5 ? 'active' : '']" @click="setZoom(1.5)">
              1.5x
            </button>
            <button :class="['zoom-btn', zoomLevel === 2 ? 'active' : '']" @click="setZoom(2)">
              2x
            </button>
            <button class="zoom-btn" @click="resetView">
              🎯 居中
            </button>
          </div>
        </div>

        <div class="algorithm-explanation">
          <div class="explanation-section">
            <h4>📐 8个关键点位计算</h4>
            <div class="point-diagram">
              <div class="point-set">
                <div class="point-group import">
                  <div class="point-dot"></div>
                  <span>进口道 4点</span>
                </div>
                <div class="splitter">|</div>
                <div class="point-group export">
                  <div class="point-dot"></div>
                  <span>出口道 4点</span>
                </div>
              </div>
            </div>
            <p class="explanation-text">
              每条道路按中线镜像对称，进口道（进入路口）和出口道（离开路口）各有4个关键点位，
              精确定义车道边界和区域的几何结构。
            </p>
          </div>

          <div class="explanation-section">
            <h4>🎯 坐标系变换</h4>
            <div class="coordinate-info">
              <div class="coord-item">
                <span class="coord-label">系统坐标系:</span>
                <span class="coord-value">笛卡尔坐标 (米)</span>
              </div>
              <div class="coord-item">
                <span class="coord-label">像素转换:</span>
                <span class="coord-value">{{ demoParams.pixelScale }} 像素/米</span>
              </div>
              <div class="coord-item">
                <span class="coord-label">原点位置:</span>
                <span class="coord-value">路口中心 (0, 0)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 算法步骤 -->
    <section v-if="algorithmResult" class="algorithm-steps">
      <h3>🔄 算法执行步骤</h3>
      <div class="steps-list">
        <div class="step-item" v-for="(step, index) in algorithmSteps" :key="index">
          <div class="step-number">{{ index + 1 }}</div>
          <div class="step-content">
            <h4>{{ step.title }}</h4>
            <p>{{ step.description }}</p>
            <div v-if="step.details" class="step-details">
              <code>{{ step.details }}</code>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 数据输出 -->
    <section v-if="algorithmResult" class="output-section">
      <div class="output-header">
        <h3>📊 算法输出数据</h3>
        <button class="btn-secondary btn-small" @click="toggleOutput">
          {{ showOutput ? '收起' : '展开' }}
        </button>
      </div>
      
      <div v-show="showOutput" class="output-content">
        <div class="output-tabs">
          <button 
            v-for="tab in outputTabs" 
            :key="tab.id"
            :class="['tab-btn', activeOutputTab === tab.id ? 'active' : '']"
            @click="activeOutputTab = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>
        
        <div class="output-data">
          <pre v-if="activeOutputTab === 'geometry'" class="output-json">
{{ JSON.stringify(algorithmResult.geometry, null, 2) }}
          </pre>
          <pre v-if="activeOutputTab === 'pixels'" class="output-json">
{{ JSON.stringify(algorithmResult.pixels, null, 2) }}
          </pre>
          <pre v-if="activeOutputTab === 'metadata'" class="output-json">
{{ JSON.stringify(algorithmResult.metadata, null, 2) }}
          </pre>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue'
import { 
  IntersectionGeometry, 
  type IntersectionParams,
  type IntersectionOutput 
} from '../core/IntersectionGeometry'

// 响应式数据
const canvasRef = ref<HTMLCanvasElement>()
const algorithmResult = ref<IntersectionOutput | null>(null)
const executionTime = ref<0>(0)
const zoomLevel = ref<1>(1)
const showOutput = ref(false)
const activeOutputTab = ref<'geometry' | 'pixels' | 'metadata'>('geometry')

const demoParams = reactive({
  roadCount: 4,
  laneWidth: 3.5,
  roadLength: 50,
  intersectionRadius: 15,
  dividerWidth: 0.15,
  pixelScale: 10
})

const displayOptions = reactive({
  showCenter: true,
  showRoadPoints: true,
  showImportPoints: true,
  showExportPoints: true,
  showLaneRectangles: true,
  showCoordinates: false
})

const algorithmSteps = ref([
  {
    title: '初始化几何参数',
    description: '设置道路数量、车道宽度、分割线宽度等基础参数'
  },
  {
    title: '计算道路角度',
    description: `根据道路数量 ${demoParams.roadCount} 计算各道路的角度分布`,
    details: `angleStep = 2π / ${demoParams.roadCount} = ${(2 * Math.PI / demoParams.roadCount).toFixed(3)} rad`
  },
  {
    title: '生成8个关键点位',
    description: '为每条道路计算进出口道的8个关键几何点位',
    details: `每条道路: 进口道4点 + 出口道4点 = 8个关键点`
  },
  {
    title: '中线镜像对称布局',
    description: '确保进口道和出口道围绕道路中线完美对称'
  },
  {
    title: '坐标精度处理',
    description: '将所有坐标值保留2位小数精度'
  },
  {
    title: '像素坐标转换',
    description: `将米单位坐标转换为像素坐标，比例 ${demoParams.pixelScale}:1`
  },
  {
    title: '生成输出数据',
    description: '整合几何数据、像素数据和元数据'
  }
])

const outputTabs = [
  { id: 'geometry' as const, label: '几何数据 (米)' },
  { id: 'pixels' as const, label: '像素数据' },
  { id: 'metadata' as const, label: '元数据' }
]

// 几何算法实例
let geometry: IntersectionGeometry | null = null
let canvas: CanvasRenderingContext2D | null = null

// 初始化
onMounted(async () => {
  await nextTick()
  geometry = new IntersectionGeometry()
  
  if (canvasRef.value) {
    canvas = canvasRef.value.getContext('2d')
    runAlgorithm()
  }
})

// 运行算法
const runAlgorithm = () => {
  if (!geometry || !canvas || !canvasRef.value) return

  const startTime = performance.now()
  
  // 生成几何数据
  algorithmResult.value = geometry.generate({
    ...demoParams,
    pixelScale: demoParams.pixelScale
  })
  
  const endTime = performance.now()
  executionTime.value = Math.round(endTime - startTime)
  
  // 更新算法步骤中的动态数值
  updateAlgorithmSteps()
  
  // 渲染
  renderAlgorithmOutput()
}

// 更新算法步骤
const updateAlgorithmSteps = () => {
  algorithmSteps.value[1].details = `angleStep = 2π / ${demoParams.roadCount} = ${(2 * Math.PI / demoParams.roadCount).toFixed(3)} rad`
}

// 渲染算法输出
const renderAlgorithmOutput = () => {
  if (!canvas || !canvasRef.value || !algorithmResult.value) return

  const ctx = canvas
  const { width, height } = canvasRef.value
  const scale = Math.min(width, height) / 120 * zoomLevel.value

  // 清空画布
  ctx.clearRect(0, 0, width, height)
  
  // 设置背景
  ctx.fillStyle = '#f8f9fa'
  ctx.fillRect(0, 0, width, height)
  
  // 移动到中心点
  ctx.save()
  ctx.translate(width / 2, height / 2)

  // 绘制网格
  drawDebugGrid(ctx, scale)

  // 绘制路口数据
  drawIntersectionDebug(ctx, algorithmResult.value.geometry, scale)

  ctx.restore()
}

// 绘制调试网格
const drawDebugGrid = (ctx: CanvasRenderingContext2D, scale: number) => {
  ctx.strokeStyle = '#e0e0e0'
  ctx.lineWidth = 0.5

  const gridSize = 10 * scale
  
  for (let x = -300; x < 300; x += gridSize) {
    ctx.beginPath()
    ctx.moveTo(x, -300)
    ctx.lineTo(x, 300)
    ctx.stroke()
  }
  
  for (let y = -300; y < 300; y += gridSize) {
    ctx.beginPath()
    ctx.moveTo(-300, y)
    ctx.lineTo(300, y)
    ctx.stroke()
  }

  // 坐标轴
  ctx.strokeStyle = '#999'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(-300, 0)
  ctx.lineTo(300, 0)
  ctx.moveTo(0, -300)
  ctx.lineTo(0, 300)
  ctx.stroke()
}

// 绘制路口调试视图
const drawIntersectionDebug = (
  ctx: CanvasRenderingContext2D, 
  data: IntersectionOutput['geometry'], 
  scale: number
) => {
  // 中心点
  if (displayOptions.showCenter) {
    ctx.beginPath()
    ctx.arc(data.center.x * scale, data.center.y * scale, 8, 0, Math.PI * 2)
    ctx.fillStyle = '#e74c3c'
    ctx.fill()
    ctx.strokeStyle = '#c0392b'
    ctx.lineWidth = 2
    ctx.stroke()
  }

  // 绘制道路
  data.roads.forEach((road, index) => {
    if (displayOptions.showRoadPoints) {
      drawRoadDebug(ctx, road, scale, index)
    }
  })

  // 人行横道和停止线
  if (displayOptions.showRoadPoints) {
    data.crosswalks.forEach(crosswalk => {
      crosswalk.vertices.forEach(vertex => {
        ctx.beginPath()
        ctx.arc(vertex.x * scale, vertex.y * scale, 4, 0, Math.PI * 2)
        ctx.fillStyle = '#7f8c8d'
        ctx.fill()
      })
    })

    data.stopLines.forEach(stopLine => {
      ctx.beginPath()
      ctx.moveTo(stopLine.line.start.x * scale, stopLine.line.start.y * scale)
      ctx.lineTo(stopLine.line.end.x * scale, stopLine.line.end.y * scale)
      ctx.strokeStyle = '#e74c3c'
      ctx.lineWidth = 3
      ctx.stroke()
    })
  }
}

// 绘制道路调试视图
const drawRoadDebug = (
  ctx: CanvasRenderingContext2D,
  road: IntersectionOutput['geometry']['roads'][0],
  scale: number,
  index: number
) => {
  const directionNames = ['东', '北', '西', '南']
  const direction = directionNames[index] || `方向${index}`

  // 进口道点位（左侧 - 橙色）
  if (displayOptions.showImportPoints) {
    const importPoints = [
      road.points.leftFarLeft,
      road.points.leftFarRight,
      road.points.leftNearLeft,
      road.points.leftNearRight
    ]

    importPoints.forEach((point, i) => {
      ctx.beginPath()
      ctx.arc(point.x * scale, point.y * scale, 6, 0, Math.PI * 2)
      ctx.fillStyle = '#e67e22'
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.stroke()

      if (displayOptions.showCoordinates) {
        ctx.fillStyle = '#333'
        ctx.font = '10px Arial'
        ctx.textAlign = 'center'
        ctx.fillText(
          `(${point.x}, ${point.y})`,
          point.x * scale,
          point.y * scale + 15
        )
      }
    })
  }

  // 出口道点位（右侧 - 绿色）
  if (displayOptions.showExportPoints) {
    const exportPoints = [
      road.points.rightFarLeft,
      road.points.rightFarRight,
      road.points.rightNearLeft,
      road.points.rightNearRight
    ]

    exportPoints.forEach(point => {
      ctx.beginPath()
      ctx.arc(point.x * scale, point.y * scale, 6, 0, Math.PI * 2)
      ctx.fillStyle = '#2ecc71'
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.stroke()

      if (displayOptions.showCoordinates) {
        ctx.fillStyle = '#333'
        ctx.font = '10px Arial'
        ctx.textAlign = 'center'
        ctx.fillText(
          `(${point.x}, ${point.y})`,
          point.x * scale,
          point.y * scale + 15
        )
      }
    })
  }

  // 道路标签
  if (algorithmResult.value) {
    ctx.fillStyle = '#333'
    ctx.font = '14px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(
      direction,
      road.points.leftFarLeft.x * scale,
      road.points.leftFarLeft.y * scale - 20
    )
  }
}

// 设置缩放
const setZoom = (level: number) => {
  zoomLevel.value = level
  if (algorithmResult.value) {
    renderAlgorithmOutput()
  }
}

// 重置视图
const resetView = () => {
  zoomLevel.value = 1
  if (algorithmResult.value) {
    renderAlgorithmOutput()
  }
}

// 切换输出面板
const toggleOutput = () => {
  showOutput.value = !showOutput.value
}

// 监听参数变化
watch(demoParams, runAlgorithm, { deep: true })
watch(displayOptions, () => {
  if (algorithmResult.value) {
    renderAlgorithmOutput()
  }
}, { deep: true })
</script>

<style scoped>
.algorithm-demo-page {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-title {
  font-size: 2rem;
  color: #2c3e50;
  margin-bottom: 0.5rem;
};

.page-subtitle {
  color: #7f8c8d;
  font-size: 1.1rem;
}

.demo-container {
  display: grid;
  grid-template-columns: 350px 1fr;
  gap: 2rem;
  margin-bottom: 2rem;
}

.demo-controls {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  height: fit-content;
}

.controls-section {
  margin-bottom: 2rem;
  border-bottom: 1px solid #f8f8f8f8;
  padding-bottom: 1rem;
}

.controls-section h3 {
  color: #2c3e50;
  font-size: 1.1rem;
  margin-bottom: 1rem;
}

.param-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.param-item {
  display: flex;
  flex-direction: column;
}

.param-item label {
  font-size: 0.8rem;
  color: #6c757d;
  margin-bottom: 0.25rem;
}

.param-item input {
  padding: 0.5rem;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  font-size: 0.9rem;
}

.btn-primary {
  width: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 0.75rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
}

.visibility-controls {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.visibility-controls label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.9rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.5rem;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem;
  background: #f8f9ff8f9fa;
  border-radius: 6px;
  font-size: 0.9rem;
}

.stat-label {
  color: #6c757d;
}

.stat-value {
  color: #495057;
  font-weight: 600;
}

.demo-visualization {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.canvas-wrapper {
  position: relative;
  text-align: center;
  margin-bottom: 1.5rem;
}

.debug-canvas {
  border: 2px solid #e9ecef;
  border-radius: 8px;
  background: white;
}

.canvas-controls {
  margin-top: 1rem;
  display: flex;
  gap: 0.5rem;
  justify-content: center;
}

.zoom-btn {
  padding: 0.5rem 1rem;
  background: #f8f8f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.8rem;
  transition: all 0.3s ease;
}

.zoom-btn:hover,
.zoom-btn.active {
  background: #667eea;
  color: white;
}

.algorithm-explanation {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.explanation-section h4 {
  color: #2c3e50;
  margin-bottom: 1rem;
  font-size: 1rem;
}

.point-diagram {
  background: #f8f8f8f9fa;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.point-set {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.point-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.point-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.point-group.import .point-dot {
  background: #e67e22;
}

.point-group.export .point-dot {
  background: #2ecc71;
}

.splitter {
  font-weight: bold;
  color: #6c757d;
}

.explanation-text {
  color: #6c757d;
  font-size: 0.9rem;
  line-height: 1.5;
}

.coordinate-info {
  background: #f8f8f8f9fa;
  padding: 1rem;
  border-radius: 8px;
}

.coord-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

.coord-label {
  color: #6c757d;
}

.coord-value {
  color: #495057;
  font-weight: 500;
}

.algorithm-steps {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  margin-bottom: 2rem;
}

.algorithm-steps h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.steps-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.step-item {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  background: #f8f8f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.step-number {
  background: #667eea;
  color: white;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 0.9rem;
}

.step-content h4 {
  color: #2c3e50;
  margin-bottom: 0.25rem;
  font-size: 1rem;
}

.step-content p {
  color: #6c757d;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

.step-details {
  background: white;
  padding: 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
}

.step-details code {
  color: #e74c3c;
  font-family: 'Courier New', monospace;
}

.output-section {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.output-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.output-header h3 {
  color: #2c3e50;
  margin: 0;
}

.btn-secondary {
  background: white;
  color: #667eea;
  border: 1px solid #667eea;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.9rem;
}

.btn-secondary:hover {
  background: #667eea;
  color: white;
}

.btn-small {
  padding: 0.25rem 0.75rem;
  font-size: 0.8rem;
}

.output-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  border-bottom: 1px solid #e9ecef;
}

.tab-btn {
  background: none;
  border: none;
  padding: 0.75rem 1rem;
  cursor: pointer;
  font-size: 0.9rem;
  color: #6c757d;
  border-bottom: 2px solid transparent;
  transition: all 0.3s ease;
}

.tab-btn.active {
  color: #667eea;
  border-bottom-color: #667eea;
}

.output-data {
  max-height: 300px;
  overflow-y: auto;
}

.output-json {
  background: #f8f8f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  padding: 1rem;
  font-family: 'Courier New', monospace;
  font-size: 0.8rem;
  white-space: pre-wrap;
  margin: 0;
  overflow-x: auto;
}

@media (max-width: 1024px) {
  .demo-container {
    grid-template-columns: 1fr;
  }
  
  .algorithm-explanation {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .param-grid {
    grid-template-columns: 1fr;
  }
  
  .canvas-controls {
    flex-wrap: wrap;
  }
  
  .step-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .output-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
}
</style>
