<template>
  <div class="index-page">
    <!-- Hero Section -->
    <el-card class="hero-card" shadow="never">
      <div class="hero-content">
        <div class="hero-header">
          <div class="hero-title">
            <el-icon class="title-icon"><LocationInformation /></el-icon>
            <h1>Intersection Geometry Studio</h1>
          </div>
          <p class="hero-subtitle">
            一个强大的路口几何坐标生成与可视化系统，支持算法调试、实时渲染和精确分析
          </p>
        </div>
        
        <el-row :gutter="24" class="hero-features">
          <el-col :xs="24" :sm="8">
            <el-card class="feature-card" shadow="hover">
              <template #header>
                <div class="feature-header">
                  <el-icon class="feature-icon" color="#409EFF"><Aim /></el-icon>
                  <h3>精确算法</h3>
                </div>
              </template>
              <p>基于物理约束的几何计算，支持8个关键点位精确计算</p>
            </el-card>
          </el-col>
          <el-col :xs="24" :sm="8">
            <el-card class="feature-card" shadow="hover">
              <template #header>
                <div class="feature-header">
                  <el-icon class="feature-icon" color="#67C23A"><Monitor /></el-icon>
                  <h3>可视化渲染</h3>
                </div>
              </template>
              <p>实时 Canvas 渲染与交互，支持缩放、导出等功能</p>
            </el-card>
          </el-col>
          <el-col :xs="24" :sm="8">
            <el-card class="feature-card" shadow="hover">
              <template #header>
                <div class="feature-header">
                  <el-icon class="feature-icon" color="#E6A23C"><Setting /></el-icon>
                  <h3>灵活配置</h3>
                </div>
              </template>
              <p>支持多种路口类型与参数，实时调整配置</p>
            </el-card>
          </el-col>
        </el-row>

        <div class="hero-actions">
          <el-button type="primary" size="large" @click="$emit('switch-tab', 'canvas')" :icon="EditPen">
            开始绘制
          </el-button>
          <el-button size="large" @click="$emit('switch-tab', 'algorithm')" :icon="Cpu">
            查看算法
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- Demo Section -->
    <el-row :gutter="20" class="demo-section">
      <el-col :xs="24" :sm="8">
        <el-card class="demo-card" shadow="hover">
          <template #header>
            <div class="demo-header">
              <el-icon class="demo-icon" color="#409EFF"><EditPen /></el-icon>
              <h3>几何绘制器</h3>
            </div>
          </template>
          <p class="demo-desc">实时参数调整与坐标计算</p>
          <el-divider />
          <ul class="demo-features">
            <li><el-icon><Check /></el-icon>支持 3-5 向路口</li>
            <li><el-icon><Check /></el-icon>双向车道布局</li>
            <li><el-icon><Check /></el-icon>精确坐标系</li>
            <li><el-icon><Check /></el-icon>像素/米双单位</li>
          </ul>
          <el-divider />
          <el-button type="primary" @click="$emit('switch-tab', 'canvas')" style="width: 100%">
            体验绘制器
          </el-button>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :sm="8">
        <el-card class="demo-card" shadow="hover">
          <template #header>
            <div class="demo-header">
              <el-icon class="demo-icon" color="#67C23A"><Cpu /></el-icon>
              <h3>算法演示</h3>
            </div>
          </template>
          <p class="demo-desc">核心算法原理与调试视图</p>
          <el-divider />
          <ul class="demo-features">
            <li><el-icon><Check /></el-icon>8个关键点位计算</li>
            <li><el-icon>

<Check /></el-icon>中线镜像对称</li>
            <li><el-icon><Check /></el-icon>车道矩形绘制</li>
            <li><el-icon><Check /></el-icon>层级控制</li>
          </ul>
          <el-divider />
          <el-button type="success" @click="$emit('switch-tab', 'algorithm')" style="width: 100%">
            算法分析
          </el-button>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :sm="8">
        <el-card class="demo-card" shadow="hover">
          <template #header>
            <div class="demo-header">
              <el-icon class="demo-icon" color="#E6A23C"><Monitor /></el-icon>
              <h3>渲染层</h3>
            </div>
          </template>
          <p class="demo-desc">独立的绘制层架构</p>
          <el-divider />
          <ul class="demo-features">
            <li><el-icon><Check /></el-icon>Canvas 渲染引擎</li>
            <li><el-icon><Check /></el-icon>实时重绘</li>
            <li><el-icon><Check /></el-icon>图片导出</li>
            <li><el-icon><Check /></el-icon>响应式设计</li>
          </ul>
          <el-divider />
          <el-button type="warning" @click="$emit('switch-tab', 'rendering')" style="width: 100%">
            渲染技术
          </el-button>
        </el-card>
      </el-col>
    </el-row>

    <!-- Tech Stack -->
    <el-card class="tech-stack" shadow="never">
      <template #header>
        <div class="tech-header">
          <el-icon class="tech-title-icon"><Tools /></el-icon>
          <h2>技术栈</h2>
        </div>
      </template>
      
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :lg="6">
          <div class="tech-category">
            <div class="tech-category-header">
              <el-icon class="tech-category-icon" color="#409EFF"><Star /></el-icon>
              <h4>前端框架</h4>
            </div>
            <div class="tech-tags">
              <el-tag type="primary">Vue 3</el-tag>
              <el-tag type="danger">TypeScript</el-tag>
              <el-tag type="success">Composition API</el-tag>
            </div>
          </div>
        </el-col>
        
        <el-col :xs="24" :sm="12" :lg="6">
          <div class="tech-category">
            <div class="tech-category-header">
              <el-icon class="tech-category-icon" color="#67C23A"><Setting /></el-icon>
              <h4>构建工具</h4>
            </div>
            <div class="tech-tags">
              <el-tag type="info">Vite</el-tag>
              <el-tag type="warning">ESBuild</el-tag>
              <el-tag>Element Plus</el-tag>
            </div>
          </div>
        </el-col>
        
        <el-col :xs="24" :sm="12" :lg="6">
          <div class="tech-category">
            <div class="tech-category-header">
              <el-icon class="tech-category-icon" color="#E6A23C"><Monitor /></el-icon>
              <h4>渲染技术</h4>
            </div>
            <div class="tech-tags">
              <el-tag type="danger">Canvas API</el-tag>
              <el-tag type="warning">SVG</el-tag>
              <el-tag type="info">响应式设计</el-tag>
            </div>
          </div>
        </el-col>
        
        <el-col :xs="24" :sm="12" :lg="6">
          <div class="tech-category">
            <div class="tech-category-header">
              <el-icon class="tech-category-icon" color="#909399"><Cpu /></el-icon>
              <h4>几何计算</h4>
            </div>
            <div class="tech-tags">
              <el-tag type="success">向量数学</el-tag>
              <el-tag type="primary">三角函数</el-tag>
              <el-tag type="info">坐标系变换</el-tag>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { 
  LocationInformation,
  Aim,
  Monitor,
  Setting,
  EditPen,
  Cpu,
  Check,
  Tools,
  Star
} from '@element-plus/icons-vue'

defineEmits<{
  'switch-tab': [tab: string]
}>()
</script>

<style scoped>
.index-page {
  padding: 20px;
}

/* Hero Section */
.hero-card {
  margin-bottom: 30px;
}

.hero-content {
  text-align: center;
}

.hero-header {
  margin-bottom: 40px;
}

.hero-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  margin-bottom: 20px;
}

.title-icon {
  font-size: 2.5rem;
  color: var(--el-color-primary);
}

.hero-title h1 {
  font-size: 2.5rem;
  margin: 0;
  color: var(--el-text-color-primary);
  font-weight: 600;
}

.hero-subtitle {
  font-size: 1.1rem;
  color: var(--el-text-color-regular);
  line-height: 1.6;
  margin: 0;
}

.hero-features {
  margin-bottom: 40px;
}

.feature-card {
  height: 100%;
  text-align: center;
}

.feature-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.feature-icon {
  font-size: 1.5rem;
}

.feature-header h3 {
  margin: 0;
  font-size: 1.1rem;
  color: var(--el-text-color-primary);
}

.feature-card p {
  margin: 0;
  color: var(--el-text-color-secondary);
  line-height: 1.5;
}

.hero-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
}

/* Demo Section */
.demo-section {
  margin-bottom: 30px;
}

.demo-card {
  height: 100%;
  text-align: center;
}

.demo-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.demo-icon {
  font-size: 1.5rem;
}

.demo-header h3 {
  margin: 0;
  font-size: 1.1rem;
  color: var(--el-text-color-primary);
}

.demo-desc {
  margin: 10px 0;
  color: var(--el-text-color-secondary);
}

.demo-features {
  list-style: none;
  padding: 0;
  margin: 15px 0;
}

.demo-features li {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
  color: var(--el-text-color-secondary);
  justify-content: flex-start;
}

.demo-features .el-icon {
  color: var(--el-color-success);
}

/* Tech Stack */
.tech-stack {
  margin-bottom: 30px;
}

.tech-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.tech-title-icon {
  font-size: 1.5rem;
  color: var(--el-color-warning);
}

.tech-header h2 {
  margin: 0;
  color: var(--el-text-color-primary);
  font-weight: 600;
}

.tech-category {
  text-align: center;
  padding: 20px;
  height: 100%;
}

.tech-category-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 15px;
}

.tech-category-icon {
  font-size: 1.2rem;
}

.tech-category-header h4 {
  margin: 0;
  font-size: 1rem;
  color: var(--el-text-color-primary);
}

.tech-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

/* Responsive Design */
@media (max-width: 768px) {
  .hero-title h1 {
    font-size: 1.8rem;
  }
  
  .hero-subtitle {
    font-size: 1rem;
  }
  
  .hero-actions {
    flex-direction: column;
    align-items: center;
  }
  
  .demo-features li {
    justify-content: center;
  }
}

@media (max-width: 576px) {
  .hero-title h1 {
    font-size: 1.5rem;
  }
  
  .title-icon {
    font-size: 2rem;
  }
  
  .feature-card,
  .demo-card {
    margin-bottom: 15px;
  }
}
</style>
