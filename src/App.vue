<template>
  <div id="app">
    <!-- Header -->
    <el-header class="app-header">
      <div class="header-content">
        <div class="app-title">
          <el-icon class="title-icon"><LocationInformation /></el-icon>
          <div>
            <h1>Intersection Geometry Studio</h1>
            <p class="subtitle">路口几何坐标生成与可视化系统</p>
          </div>
        </div>
        
        <el-menu 
          :default-active="activeTab" 
          mode="horizontal" 
          class="nav-menu"
          @select="handleTabSelect"
        >
          <el-menu-item index="visualizer">
            <el-icon><View /></el-icon>
            <span>几何可视化</span>
          </el-menu-item>
          <el-menu-item index="index">
            <el-icon><House /></el-icon>
            <span>首页</span>
          </el-menu-item>
          <el-menu-item index="canvas">
            <el-icon><EditPen /></el-icon>
            <span>几何绘制</span>
          </el-menu-item>
          <el-menu-item index="algorithm">
            <el-icon><Cpu /></el-icon>
            <span>算法演示</span>
          </el-menu-item>
          <el-menu-item index="rendering">
            <el-icon><Monitor /></el-icon>
            <span>渲染层</span>
          </el-menu-item>
        </el-menu>
      </div>
    </el-header>

    <!-- Main Content -->
    <el-main class="app-main">
      <KeepAlive>
        <component :is="currentComponent" @switch-tab="handleTabSwitch" />
      </KeepAlive>
    </el-main>

    <!-- Footer -->
    <el-footer class="app-footer">
      <div class="footer-content">
        <p>© 2024 Intersection Geometry Algorithm</p>
        <div class="footer-tech">
          <el-tag size="small" type="primary">Vue 3</el-tag>
          <el-tag size="small" type="success">TypeScript</el-tag>
          <el-tag size="small" type="warning">Element Plus</el-tag>
        </div>
      </div>
    </el-footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, defineAsyncComponent } from 'vue'
import { 
  LocationInformation, 
  House, 
  EditPen, 
  Cpu, 
  Monitor,
  View
} from '@element-plus/icons-vue'
import GeometryCanvas from './components/GeometryCanvas.vue'
import AlgorithmDemo from './components/AlgorithmDemo.vue'
import RenderingDemo from './components/RenderingDemo.vue'
import IntersectionVisualizer from './components/IntersectionVisualizer.vue'

const activeTab = ref('visualizer')


const currentComponent = computed(() => {
  switch (activeTab.value) {
    case 'index':
      return defineAsyncComponent(() => import('./views/Index.vue'))
    case 'canvas':
      return GeometryCanvas
    case 'algorithm':
      return AlgorithmDemo
    case 'rendering':
      return RenderingDemo
    case 'visualizer':
      return IntersectionVisualizer
    default:
      return defineAsyncComponent(() => import('./views/Index.vue'))
  }
})

const handleTabSelect = (key: string) => {
  activeTab.value = key
}

const handleTabSwitch = (key: string) => {
  activeTab.value = key
}
</script>

<style scoped>
#app {
  min-height: 100vh;
  background-color: var(--el-bgColor);
}

.app-header {
  background: linear-gradient(135deg, var(--el-color-primary) 0%, var(--el-color-primary-light-3) 100%);
  padding: 0;
  box-shadow: var(--el-box-shadow);
  border-bottom: 1px solid var(--el-border-color-lighter);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  height: 80px;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.app-title {
  display: flex;
  align-items: center;
  gap: 15px;
}

.title-icon {
  font-size: 2rem;
  color: white;
}

.app-title h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: white;
}

.subtitle {
  margin: 0;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 400;
}

.nav-menu {
  background: transparent !important;
  border: none !important;
}

.nav-menu .el-menu-item {
  color: white !important;
  border-bottom: none !important;
}

.nav-menu .el-menu-item:hover {
  background: rgba(255, 255, 255, 0.1) !important;
}

.nav-menu .el-menu-item.is-active {
  background: rgba(255, 255, 255, 0.2) !important;
  border-bottom: 2px solid white !important;
}

.app-main {
  min-height: calc(100vh - 140px);
  padding: 20px;
  margin-top: 80px; /* 为固定顶部留出空间 */
}

.app-footer {
  background: var(--el-bgColor-page);
  border-top: 1px solid var(--el-border-color-lighter);
  padding: 0;
}

.footer-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
}

.footer-content p {
  margin: 0;
  color: var(--el-text-color-secondary);
  font-size: 0.875rem;
}

.footer-tech {
  display: flex;
  gap: 8px;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 15px;
    padding: 15px;
  }
  
  .app-title {
    text-align: center;
  }
  
  .nav-menu {
    width: 100%;
  }
  
  .footer-content {
    flex-direction: column;
    gap: 10px;
    text-align: center;
  }
  
  .app-main {
    padding: 15px;
  }
}
</style>
