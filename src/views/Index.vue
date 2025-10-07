<template>
  <div class="index-page">
    <IntersectionParamConfig v-model="params" />
    <IntersectionVisualizer :intersection-model="params" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { IntersectionModel, exampleIntersectionModel } from '../core/renderer'
import IntersectionParamConfig from '../components/IntersectionParamConfig.vue'
import IntersectionVisualizer from '../components/IntersectionVisualizer.vue'

const params = ref<IntersectionModel>(exampleIntersectionModel)
</script>

<style scoped>
.index-page {
  display: flex;
  gap: 20px;
  height: 100%;
}
</style>
