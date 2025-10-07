<template>
  <!-- 背景网格 -->
  <defs>
    <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
      <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#ff0000" stroke-width="0.5" />
    </pattern>
  </defs>
  <rect
    :x="viewBox.minX"
    :y="viewBox.minY"
    :width="viewBox.maxX - viewBox.minX"
    :height="viewBox.maxY - viewBox.minY"
    fill="url(#grid)"
  />

  <!-- 坐标轴（调试用） -->
  <g stroke="#ff0000" stroke-width="2" opacity="0.5">
    <!-- X轴 -->
    <line
      :x1="viewBox.minX"
      :y1="(viewBox.minY + viewBox.maxY) / 2"
      :x2="viewBox.maxX"
      :y2="(viewBox.minY + viewBox.maxY) / 2"
    />
    <!-- Y轴 -->
    <line
      :x1="(viewBox.minX + viewBox.maxX) / 2"
      :y1="viewBox.minY"
      :x2="(viewBox.minX + viewBox.maxX) / 2"
      :y2="viewBox.maxY"
    />
    <!-- 原点标记 -->
    <circle
      :cx="(viewBox.minX + viewBox.maxX) / 2"
      :cy="(viewBox.minY + viewBox.maxY) / 2"
      r="5"
      fill="#ff0000"
    />
  </g>
</template>
<script setup lang="ts">
const props = defineProps<{
  viewBox: {
    minX: number
    minY: number
    maxX: number
    maxY: number
  }
}>()
</script>
