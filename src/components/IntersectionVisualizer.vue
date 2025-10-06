<template>
  <el-card
    class="intersection-visualizer"
    :body-style="{ height: '100%', boxSizing: 'border-box' }"
  >
    <svg
      :viewBox="`${viewBox.minX} ${viewBox.minY} ${viewBox.maxX} ${viewBox.maxY}`"
      class="intersection-svg"
    >
      <!-- 背景网格 -->
      <!-- <path
        :d="`M ${viewBox.maxX / 2} 0 L 0 0 0 ${viewBox.maxY}`"
        fill="none"
        stroke="#ff0000"
        stroke-width="0.5"
      /> -->

      <!-- 中心点 -->
      <circle
        :cx="props.params.center.x"
        :cy="props.params.center.y"
        :r="props.params.centerRadius"
        fill="rgba(255, 0, 0, 0.3)"
        stroke="#ff0000"
        stroke-width="2"
      />
    </svg>
  </el-card>
</template>

<script setup lang="ts">
import { defineProps } from 'vue'
import { IntersectionGeometry, IntersectionGeometryParams } from '../core/geometry'

// 响应式数据
const props = defineProps<{
  params: IntersectionGeometryParams
}>()
const viewBox = {
  minX: 0,
  minY: 0,
  maxX: 1000,
  maxY: 1000,
}
const intersectionGeometry = new IntersectionGeometry(props.params)
console.log(intersectionGeometry)
</script>

<style scoped>
.intersection-visualizer {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  background-color: var(--el-bg-color-page);
}
.intersection-svg {
  height: 100%;
  border: 1px solid var(--el-color-success);
}
</style>
