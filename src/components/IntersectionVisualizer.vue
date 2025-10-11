<template>
  <el-card
    class="intersection-visualizer"
    :body-style="{ height: '100%', boxSizing: 'border-box' }"
  >
    <svg
      :viewBox="`${viewBox.minX} ${viewBox.minY} ${viewBox.maxX} ${viewBox.maxY}`"
      class="intersection-svg"
    >
      <SvgGrid :viewBox="viewBox" />
      <g v-html="renderer.svgStr" />
    </svg>
  </el-card>
</template>

<script setup lang="ts">
import { computed, defineProps } from 'vue'
import { SVGRenderer, IntersectionModel } from '../core/renderer'
import SvgGrid from './SvgGrid.vue'

// 响应式数据
const props = defineProps<{
  intersectionModel: IntersectionModel
}>()

const viewBox = {
  minX: 0,
  minY: 0,
  maxX: 1000,
  maxY: 1000,
}
const rendererConfig = {
  width: viewBox.maxX - viewBox.minX,
  height: viewBox.maxY - viewBox.minY,
}

// 使用 computed 创建响应式渲染器
const renderer = computed(() => {
  return new SVGRenderer(props.intersectionModel, rendererConfig)
})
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
  /* border: 1px solid var(--el-color-success); */
}
</style>
