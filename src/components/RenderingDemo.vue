<template>
  <div class="rendering-demo-page">
    <div class="page-header">
      <h1 class="page-title">🎭 渲染层架构</h1>
      <p class="page-subtitle">独立的绘制层技术与实时渲染系统</p>
    </div>

    <div class="architecture-overview">
      <div class="arch-diagram">
        <h3>🏗️ 架构设计</h3>
        <div class="arch-layers">
          <div class="layer">
            <div class="layer-header">🎨 渲染层 (Rendering Layer)</div>
            <ul class="layer-components">
              <li>CanvasRenderer - Canvas 渲染引擎</li>
              <li>RenderManager - 高级管理器</li>
              <li>RenderTypes - 类型定义</li>
              <li>实时重绘、图片导出</li>
            </ul>
          </div>
          <div class="layer-connector">↓</div>
          <div class="layer">
            <div class="layer-header">🧮 算法层 (Algorithm Layer)</div>
            <ul class="layer-components">
              <li>IntersectionGeometry - 核心算法</li>
              <li>坐标计算、几何运算</li>
              <li>8个关键点位生成</li>
              <li>双单位转换</li>
            </ul>
          </div>
          <div class="layer-connector">↓</div>
          <div class="layer">
            <div class="layer-header">🎯 数据层 (Data Layer)</div>
            <ul class="layer-components">
              <li>结构化的坐标数据</li>
              <li>几何数据 (米)</li>
              <li>像素数据</li>
              <li>元数据和配置</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="tech-highlights">
        <div class="highlight-item">
          <div class="highlight-icon">🎯</div>
          <h4>关注点分离</h4>
          <p>算法逻辑与绘制逻辑完全独立</p>
        </div>
        <div class="highlight-item">
          <div class="highlight-icon">⚡</div>
          <h4>实时渲染</h4>
          <p>支持动态参数调整和即时重绘</p>
        </div>
        <div class="highlight-item">
          <div class="highlight-icon">🖼️</div>
          <h4>图片导出</h4>
          <p>内置 PNG/JPEG 导出功能</p>
        </div>
        <div class="highlight-item">
          <div class="highlight-icon">📱</div>
          <h4>响应式设计</h4>
          <p>支持多尺寸画布和缩放</p>
        </div>
      </div>
    </div>

    <div class="demo-section">
      <div class="demo-header">
        <h2>🎪 渲染层演示</h2>
        <p>体验独立绘制层的强大功能</p>
      </div>

      <div class="demo-container">
        <div class="demo-controls">
          <div class="controls-section">
            <h3>渲染配置</h3>
            <div class="config-grid">
              <div class="config-item">
                <label>画布宽度</label>
                <input type="number" v-model.number="renderConfig.width" min="400" max="1000" step="50" />
              </div>
              <div class="config-item">
                <label>画布高度</label>
                <input type="number" v-model.number="renderConfig.height" min="300" max="800" step="50" />
              </div>
              <div class="config-item">
                <label>缩放级别</label>
                <select v-model="renderConfig.zoomLevel">
                  <option value="0.5">0.5x (缩小)</option>
                  <option value="1">1x (正常)</option>
                  <option value="1.5">1.5x (放大)</option>
                  <option value="2">2x (放大2倍)</option>
                </select>
              </div>
              <div class="config-item">
                <label>渲染质量</label>
                <select v-model="renderConfig.quality">
                  <option value="low">低质量 (性能优先)</option>
                  <option value="medium">中等质量</option>
                  <option value="high">高质量 (画质优先)</option>
                </select>
              </div>
            </div>
          </div>

          <div class="controls-section">
            <h3>显示设置</h3>
            <div class="visibility-grid">
              <label>
                <input type="checkbox" v-model="renderOptions.showGrid" />
                <span class="checkmark"></span>
                网格
              </label>
              <label>
                <input type="checkbox" v-model="renderOptions.showPoints" />
                <span class="checkmark"></span>
                关键点
              </label>
              <label>
                <input type="checkbox" v-model="renderOptions.showRectangles" />
                <span class="checkmark"></span>
                车道矩形
              </label>
              <label>
                <input type="checkbox" v-model="renderOptions.showLabels" />
                <span class="checkmark"></span>
                标签
              </label>
            </div>
          </div>

          <div class="controls-section">
            <h3>渲染操作</h3>
            <div class="action-buttons">
              <button class="btn-primary" @click="generateAndRender">
                🚀 生成并渲染
              </button>
              <button class="btn-secondary" @click="reRender">
                🔄 重新渲染
              </button>
              <button class="btn-secondary" @click="clearCanvas">
                🧹 清空画布
              </button>
            </div>
            
            <div class="export-buttons">
              <button class="btn-export" @click="exportImage('png')">
                📷 导出 PNG
              </button>
              <button class="btn-export" @click="exportImage('jpeg')">
                📷 导出 JPEG
              </button>
            </div>
          </div>

          <div class="controls-section">
            <h3>渲染统计</h3>
            <div class="render-stats">
              <div class="stat-item">
                <span class="stat-label">画布尺寸:</span>
                <span class="stat-value">{{ renderConfig.width }} × {{ renderConfig.height }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">缩放级别:</span>
                <span class="stat-value">{{ renderConfig.zoomLevel }}x</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">渲染时间:</span>
                <span class="stat-value">{{ renderTime }}ms</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">渲染次数:</span>
                <span class="stat-value">{{ renderCount }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="demo-visualization">
          <div class="canvas-container">
            <canvas 
              ref="canvasRef"
              :width="renderConfig.width"
              :height="renderConfig.height"
              class="render-canvas"
              @click="onCanvasClick"
            />
            
            <div class="canvas-overlay">
              <div class="zoom-indicator">
                缩放: {{ renderConfig.zoomLevel }}x
              </div>
            </div>
          </div>

          <div class="canvas-info">
            <div class="info-grid">
              <div class="info-item">
                <div class="info-icon">🎯</div>
                <div class="info-content">
                  <h4>精确渲染</h4>
                  <p>基于数学计算的像素完美渲染</p>
                </div>
              </div>
              <div class="info-item">
                <div class="info-icon">⚡</div>
                <div class="info-content">
                  <h4>高性能</h4>
                  <p>优化的 Canvas API 渲染引擎</p>
                </div>
              </div>
              <div class="info-item">
                <div class="info-icon">🎛️</div>
                <div class="info-content">
                  <h4>实时控制</h4>
                  <p>动态参数调整和即时更新</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 代码示例 -->
    <section class="code-examples">
      <h3>💻 代码示例</h3>
      
      <div class="example-tabs">
        <button 
          v-for="tab in codeTabs" 
          :key="tab.id"
          :class="['tab-btn', activeCodeTab === tab.id ? 'active' : '']"
          @click="activeCodeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="code-content">
        <div v-if="activeCodeTab === 'basic'" class="code-block">
          <div class="code-header">基础用法</div>
          <pre class="code-text">{{ codeExamples.basic }}</pre>
        </div>

        <div v-if="activeCodeTab === 'advanced'" class="code-block">
          <div class="code-header">高级配置</div>
          <pre class="code-text">{{ codeExamples.advanced }}</pre>
        </div>

        <div v-if="activeCodeTab === 'types'" class="code-block">
          <div class="code-header">TypeScript 类型</div>
          <pre class="code-text">{{ codeExamples.types }}</pre>
        </div>
      </div>
    </section>

    <!-- API 文档 -->
    <section class="api-documentation">
      <h3>API 参考</h3>
      <div class="api-table">
        <table>
          <thead>
            <tr>
              <th>方法/属性</th>
              <th>类型</th>
              <th>描述</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="api in apiReference" :key="api.name">
              <td><code>{{ api.name }}</code></td>
              <td><code>{{ api.type }}</code></td>
              <td>{{ api.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { 
  IntersectionGeometry, 
  type IntersectionParams 
} from '../core/IntersectionGeometry'

// 响应式数据
const canvasRef = ref<HTMLCanvasElement>()
const renderTime = ref(0)
const renderCount = ref(0)
const activeCodeTab = ref<'basic' | 'advanced' | 'types'>('basic')

// 渲染配置
const renderConfig = reactive({
  width: 600,
  height: 500,
  zoomLevel: 1,
  quality: 'medium'
})

// 渲染选项
const renderOptions = reactive({
  showGrid: true,
  showPoints: true,
  showRectangles: true,
  showLabels: false
})

// 几何算法参数
const geometryParams = reactive({
  roadCount: 4,
  laneWidth: 3.5,
  roadLength: 50,
  intersectionRadius: 15,
  dividerWidth: 0.15,
  pixelScale: 10
})

// 算法和画布实例
let geometry: IntersectionGeometry | null = null
let canvas: CanvasRenderingContext2D | null = null
let currentData: any = null

// 代码示例
const codeExamples = {
  basic: `import { RenderManager } from './core'

// 创建渲染管理器
const canvas = document.getElementById('canvas') as HTMLCanvasElement
const renderer = new RenderManager(canvas)

// 生成并渲染路口
const result = renderer.generateAndRender({
  roadCount: 4,
  laneWidth: 3.5,
  roadLength: 50,
  intersectionRadius: 15,
  dividerWidth: 0.15,
  pixelScale: 10
})

// 导出图片
const imageData = renderer.exportImage('png')`,

  advanced: `import { RenderManager, RenderConfig } from './core'

// 自定义渲染配置
const renderConfig: Partial<RenderConfig> = {
  colors: {
    center: { fillColor: '#ff6b6b' },
    importLane: { fillColor: 'rgba(76, 175, 80, 0.4)' },
    exportLane: { fillColor: 'rgba(255, 193, 7, 0.4)' }
  },
  grid: {
    visible: true,
    spacing: 15
  }
}

const renderer = new RenderManager(canvas, renderConfig)

// 动态更新可见性
renderer.updateVisibility({
  center: true,
  roadPoints: true,
  laneRectangles: false
})

// 调整画布大小
renderer.resize(800, 600)`,

  types: `interface RenderConfig {
  canvas: {
    width: number
    height: number
    backgroundColor?: string
    originType: 'center' | 'top-left'
  }
  scale: {
    scale: number
    offsetX?: number
    offsetY?: number
  }
  colors: ColorTheme
  grid: GridConfig
  labels: LabelConfig
  visibility: LayerVisibility
}

interface IntersectionParams {
  roadCount: number
  laneWidth: number        // 米
  roadLength: number      // 米
  intersectionRadius: number // 米
  dividerWidth: number    // 米
  pixelScale: number      // 像素/米
}`
}

// API 参考
const apiReference = [
  {
    name: 'RenderManager.generateAndRender()',
    type: 'RenderResult',
    description: '生成几何数据并进行渲染'
  },
  {
    name: 'RenderManager.reRender()',
    type: 'RenderResult',
    description: '使用现有数据重新渲染'
  },
  {
    name: 'RenderManager.updateVisibility()',
    type: 'RenderResult',
    description: '更新图层可见性设置'
  },
  {
    name: 'RenderManager.resize()',
    type: 'void',
    description: '调整画布尺寸'
  },
  {
    name: 'RenderManager.exportImage()',
    type: 'string',
    description: '导出为图片格式'
  },
  {
    name: 'RenderConfig',
    type: 'interface',
    description: '渲染配置接口'
  }
]

const codeTabs = [
  { id: 'primary' as const, label: '基础用法' },
  { id: 'advanced' as const, label: '高级配置' },
  { id: 'types' as const, label: 'TypeScript 类型' }
]

// 初始化
onMounted(async () => {
  await nextTick()
  geometry = new IntersectionGeometry()
  
  if (canvasRef.value) {
    canvas = canvasRef.value.getContext('2d')
    generateAndRender()
  }
})

// 生成并渲染
const generateAndRender = () => {
  if (!geometry || !canvas || !canvasRef.value) return

  const startTime = performance.now() 

// 生成几何数据
const data = geometry.generate({
  roadCount: geometryParams.roadCount,
  laneWidth: geometryParams.laneWidth,
  roadLength: geometryParams.roadLength,
  intersectionRadius: geometryParams.intersectionRadius,
  dividerWidth: geometryParams.dividerWidth,
  pixelScale: geometryParams.pixelScale
})

currentData = data

  // 渲染
  renderCanvas()

  const endTime = performance.now()
  renderTime.value = Math.round(endTime - startTime)
  renderCount.value++
}

// 重新渲染
const reRender = () => {
  if (!currentData) return
  renderCanvas()
  renderCount.value++
}

// 渲染画布
const renderCanvas = () => {
  if (!canvas || !canvasRef.value || !currentData) return

  const ctx = canvas
  const { width, height } = canvasRef.value

  // 清空画布并设置背景
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#f8f9fa'
  ctx.fillRect(0, 0, width, height)

  // 应用缩放和偏移
  const scale = parseFloat(renderConfig.zoomLevel.toString())
  ctx.save()
  ctx.translate(width / 2, height / 2)
  ctx.scale(scale, scale)

  // 绘制网格
  if (renderOptions.showGrid) {
    drawGrid(ctx)
  }

  // 绘制几何元素
  drawGeometry(ctx)

  ctx.restore()
}

// 绘制网格
const drawGrid = (ctx: CanvasRenderingContext2D) => {
  ctx.strokeStyle = '#e0e0e0'
  ctx.lineWidth = 0.5

  const gridSize = 20
  
  for (let x = -200; x < 200; x += gridSize) {
    ctx.beginPath()
    ctx.moveTo(x, -200)
    ctx.lineTo(x, 200)
    ctx.stroke()
  }
  
  for (let y = -200; y < 200; y += gridSize) {
    ctx.beginPath()
    ctx.moveTo(-200, y)
    ctx.lineTo(200, y)
    ctx.stroke()
  }

  // 坐标轴
  ctx.strokeStyle = '#999'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(-200, 0)
  ctx.lineTo(200, 0)
  ctx.moveTo(0, -200)
  ctx.lineTo(0, 200)
  ctx.stroke()
}

// 绘制几何元素
const drawGeometry = (ctx: CanvasRenderingContext2D) => {
  if (!currentData) return

  // 中心点
  ctx.beginPath()
  ctx.arc(0, 0, 8, 0, Math.PI * 2)
  ctx.fillStyle = '#e74c3c'
  ctx.fill()
  ctx.strokeStyle = '#c0392b'
  ctx.lineWidth = 2
  ctx.stroke()

  // 示例道路点
  const angleStep = (2 * Math.PI) / geometryParams.roadCount
  
  for (let i = 0; i < geometryParams.roadCount; i++) {
    const angle = i * angleStep
    const x = Math.cos(angle) * 80
    const y = Math.sin(angle) * 80
    
    // 进口道点
    if (renderOptions.showPoints) {
      ctx.beginPath()
      ctx.arc(x - Math.sin(angle) * 20, y + Math.cos(angle) * 20, 6, 0, Math.PI * 2)
      ctx.fillStyle = '#e67e22'
      ctx.fill()
      
      // 出口道点
      ctx.beginPath()
      ctx.arc(x + Math.sin(angle) * 20, y - Math.cos(angle) * 20, 6, 0, Math.PI * 2)
      ctx.fillStyle = '#2ecc71'
      ctx.fill()
    }
    
    if (renderOptions.showLabels) {
      ctx.fillStyle = '#333'
      ctx.font = '12px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(`道路${i + 1}`, x, y - 25)
    }
  }

  // 示例车道矩形
  if (renderOptions.showRectangles) {
    ctx.fillStyle = 'rgba(46, 204, 113, 0.3)'
    ctx.fillRect(-40, -40, 20, 80)
    
    ctx.fillStyle = 'rgba(230, 126, 34, 0.3)'
    ctx.fillRect(20, -40, 20, 80)
  }
}

// 清空画布
const clearCanvas = () => {
  if (!canvas || !canvasRef.value) return
  
  canvas.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height)
  canvas.fillStyle = '#f8f9fa'
  canvas.fillRect(0, 0, canvasRef.value.width, canvasRef.value.height)
}

// 导出图片
const exportImage = (format: string) => {
  if (!canvasRef.value) return
  
  const dataURL = canvasRef.value.toDataURL(`image/${format}`)
  const link = document.createElement('a')
  link.download = `render-demo.${format}`
  link.href = dataURL
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// 画布点击事件
const onCanvasClick = (event: MouseEvent) => {
  if (!canvasRef.value) return
  
  const rect = canvasRef.value.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  
  console.log(`Clicked at: ${x}, ${y}`)
}

// 监听配置变化，自动重新渲染
Object.keys(renderConfig).forEach(key => {
  // 使用 computed 或在渲染函数中处理响应式更新
})
</script>

<style scoped>
.rendering-demo-page {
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
}

.page-subtitle {
  color: #7f8c8d;
  font-size: 1.1rem;
}

.architecture-overview {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 3rem;
}

.arch-diagram {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.arch-diagram h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.arch-layers {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.layer {
  background: #f8f8f8f9fa;
  border-radius: 8px;
  padding: 1rem;
  border-left: 4px solid #667eea;
}

.layer-header {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.layer-components {
  list-style: none;
  padding: 0;
  margin: 0;
}

.layer-components li {
  padding: 0.25rem 0;
  color: #6c757d;
  font-size: 0.9rem;
}

.layer-connector {
  text-align: center;
  font-size: 1.5rem;
  color: #667eea;
  font-weight: bold;
}

.tech-highlights {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.highlight-item {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  text-align: center;
}

.highlight-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.highlight-item h4 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
  font-size: 1.1rem;
}

.highlight-item p {
  color: #7f8c8d;
  font-size: 0.9rem;
}

.demo-section {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  margin-bottom: 2rem;
}

.demo-header {
  text-align: center;
  margin-bottom: 2rem;
}

.demo-header h2 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.demo-container {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 2rem;
}

.demo-controls {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.controls-section h3 {
  color: #2c3e50;
  font-size: 1.1rem;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #f8f8f8f9fa;
}

.config-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

.config-item {
  display: flex;
  flex-direction: column;
}

.config-item label {
  font-size: 0.8rem;
  color: #6c757d;
  margin-bottom: 0.25rem;
}

.config-item input,
.config-item select {
  padding: 0.5rem;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  font-size: 0.9rem;
}

.visibility-grid {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.visibility-grid label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.9rem;
}

.action-buttons,
.export-buttons {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.btn-primary,
.btn-secondary,
.btn-export {
  padding: 0.75rem;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.9rem;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-secondary {
  background: white;
  color: #667eea;
  border: 1px solid #667eea;
}

.btn-export {
  background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%);
  color: white;
}

.btn-primary:hover,
.btn-secondary:hover,
.btn-export:hover {
  transform: translateY(-1px);
}

.render-stats {
  background: #f8f8f8f9fa;
  padding: 1rem;
  border-radius: 6px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

.stat-label {
  color: #6c757d;
}

.stat-value {
  color: #495057;
  font-weight: 500;
}

.demo-visualization {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.canvas-container {
  position: relative;
  text-align: center;
}

.render-canvas {
  border: 2px solid #e9ecef;
  border-radius: 8px;
  background: white;
  cursor: crosshair;
}

.canvas-overlay {
  position: absolute;
  top: 1rem;
  right: 1rem;
} 

.zoom-indicator {
  padding: 0.5rem 1rem;
  background: rgba(102, 126, 234, 0.9);
  color: white;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
}

.canvas-info {
  background: #f8f8f8f9fa;
  padding: 1rem;
  border-radius: 8px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.info-icon {
  font-size: 1.5rem;
}

.info-content h4 {
  color: #2c3e50;
  margin-bottom: 0.25rem;
  font-size: 0.9rem;
}

.info-content p {
  color: #6c757d;
  font-size: 0.8rem;
  margin: 0;
}

.code-examples {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  margin-bottom: 2rem;
}

.code-examples h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.example-tabs {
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

.tab-btn:hover {
  color: #667eea;
}

.code-content {
  margin-top: 1rem;
}

.code-block {
  background: #f8f8f8f9fa;
  border-radius: 8px;
  overflow: hidden;
}

.code-header {
  background: #e9ecef;
  padding: 0.75rem 1rem;
  font-weight: 500;
  color: #495057;
  font-size: 0.9rem;
}

.code-text {
  padding: 1rem;
  font-family: 'Courier New', monospace;
  font-size: 0.8rem;
  line-height: 1.5;
  margin: 0;
  overflow-x: auto;
  color: #2c3e50;
}

.api-documentation {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.api-documentation h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.api-table {
  overflow-x: auto;
}

.api-table table {
  width: 100%;
  border-collapse: collapse;
}

.api-table th,
.api-table td {
  padding: 0.75rem;
  text-align: left;
  border-bottom: 1px solid #e9ecef;
}

.api-table th {
  background: #f8f8f8f9fa;
  font-weight: 600;
  color: #495057;
  font-size: 0.9rem;
}

.api-table td {
  font-size: 0.9rem;
  color: #6c757d;
}

.api-table code {
  background: #e9ecef;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  font-size: 0.8rem;
  color: #2c3e50;
}

@media (max-width: 1024px) {
  .architecture-overview {
    grid-template-columns: 1fr;
  }
  
  .tech-highlights {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .demo-container {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .config-grid {
    grid-template-columns: 1fr;
  }
  
  .tech-highlights {
    grid-template-columns: 1fr;
  }
  
  .example-tabs {
    flex-direction: column;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
