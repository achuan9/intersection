<template>
  <div class="param-config">
    <!-- 基础参数 -->
    <div class="param-section">
      <div class="section-header">
        <el-icon class="section-icon" color="#409EFF">
          <Setting />
        </el-icon>
        <h3>基础参数</h3>
      </div>
      
      <div class="param-grid">
        <!-- 第一行：道路数量和车道宽度 -->
        <div class="param-item">
          <label class="param-label">道路数量</label>
          <el-select v-model="params.roadCount" placeholder="选择道路数量" size="small">
            <el-option label="3 (T字路口)" :value="3" />
            <el-option label="4 (十字路口)" :value="4" />
            <el-option label="5 (多岔路口)" :value="5" />
          </el-select>
          <el-text type="info" size="small">路口类型</el-text>
        </div>

        <div class="param-item">
          <label class="param-label">车道宽度 (米)</label>
          <el-input-number 
            v-model="params.laneWidth"
            :min="2.5" 
            :max="5" 
            :step="0.1"
            size="small"
            controls-position="right"
          />
          <el-text type="info" size="small">标准: 3.5米</el-text>
        </div>

        <!-- 第二行：道路长度和路口半径 -->
        <div class="param-item">
          <label class="param-label">道路长度 (米)</label>
          <el-input-number 
            v-model="params.roadLength"
            :min="20" 
            :max="100" 
            :step="5"
            size="small"
            controls-position="right"
          />
          <el-text type="info" size="small">中心距边距</el-text>
        </div>

        <div class="param-item">
          <label class="param-label">路口半径 (米)</label>
          <el-input-number 
            v-model="params.intersectionRadius"
            :min="5" 
            :max="30" 
            :step="1"
            size="small"
            controls-position="right"
          />
          <el-text type="info" size="small">中心区域</el-text>
        </div>

        <!-- 第三行：分割线宽度和像素比例 -->
        <div class="param-item">
          <label class="param-label">分割线宽度 (米)</label>
          <el-input-number 
            v-model="params.dividerWidth"
            :min="0.05" 
            :max="0.5" 
            :step="0.05"
            size="small"
            controls-position="right"
          />
          <el-text type="info" size="small">进出口间距</el-text>
        </div>

        <div class="param-item">
          <label class="param-label">像素比例 (像素/米)</label>
          <el-input-number 
            v-model="params.pixelScale"
            :min="1" 
            :max="100" 
            :step="1"
            size="small"
            controls-position="right"
          />
          <el-text type="info" size="small">坐标缩放</el-text>
        </div>
      </div>
    </div>

    <!-- 显示控制 -->
    <div class="display-section">
      <div class="section-header">
        <el-icon class="section-icon" color="#67C23A">
          <View />
        </el-icon>
        <h3>显示控制</h3>
      </div>
      
      <div class="display-grid">
        <div class="display-group">
          <el-checkbox v-model="showControls.center" size="small">
            <el-icon class="checkbox-icon" color="#e74c3c">
              <Location />
            </el-icon>
            路口中心点
          </el-checkbox>
          
          <el-checkbox v-model="showControls.crosswalkPoints" size="small">
            <el-icon class="checkbox-icon" color="#7f8c8d">
              <Location />
            </el-icon>
            人行横道顶点
          </el-checkbox>
        </div>

        <div class="display-group">
          <el-checkbox v-model="showControls.laneRectangles" size="small">
            <el-icon class="checkbox-icon" color="#2ecc71">
              <Grid />
            </el-icon>
            车道矩形
          </el-checkbox>
          
          <el-checkbox v-model="showControls.coordinates" size="small">
            <el-icon class="checkbox-icon" color="#3498db">
              <Document />
            </el-icon>
            坐标标签
          </el-checkbox>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { 
  Setting, 
  View, 
  Location, 
  Grid, 
  Document 
} from '@element-plus/icons-vue'
import type { IntersectionParams } from '../core/IntersectionGeometry'

// 类型定义
interface ShowControls {
  center: boolean
  laneRectangles: boolean
  crosswalkPoints: boolean
  coordinates: boolean
}

interface Props {
  params: IntersectionParams
  showControls: ShowControls
}

interface Emits {
  (e: string): void
}

// Props 和 Emits
defineProps<Props>()
defineEmits<Emits>()
</script>

<style scoped>
.param-config {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 12px;
}

/* 基础参数区域 */
.param-section {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #e9ecef;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.section-icon {
  font-size: 16px;
}

.section-header h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

/* 参数网格布局 - 严格两列，最多3行 */
.param-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px 16px;
}

.param-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.param-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin: 0;
}

/* 显示控制区域 */
.display-section {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #e9ecef;
}

.display-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.display-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.checkbox-icon {
  margin-right: 6px;
  font-size: 12px;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .param-grid {
    grid-template-columns: 1fr;
  }
  
  .display-grid {
    grid-template-columns: 1fr;
  }
}

@media (min-width: 600px) and (max-width: 1000px) {
  .param-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px 12px;
  }
  
  .param-group {
    gap: 8px;
  }
}

@media (min-width: 1000px) {
  .param-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px 16px;
  }
  
  .param-group {
    gap: 10px;
  }
}

@media (min-width: 1400px) {
  .param-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 14px 18px;
  }
  
  .param-group {
    gap: 12px;
  }
  
  .param-item {
    gap: 8px;
  }
}

/* Element Plus 组件样式调整 */
:deep(.el-input-number) {
  width: 100%;
}

:deep(.el-input-number .el-input__inner) {
  text-align**: left;
}

:deep(.el-select) {
  width: 100%;
}

:deep(.el-checkbox) {
  width: 100%;
}

:deep(.el-checkbox__label) {
  display: flex;
  align-items: center;
  font-size: 12px;
}

:deep(.el-text) {
  font-size: 10px;
  margin-top: 2px;
}
</style>
