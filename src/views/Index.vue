<template>
  <div class="index-page">
    <IntersectionParamConfig v-model="params" />
    <IntersectionVisualizer :params="params" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { IntersectionGeometryParams } from '../core/geometry'
import IntersectionParamConfig from '../components/IntersectionParamConfig.vue'
import IntersectionVisualizer from '../components/IntersectionVisualizer.vue'

const params = ref<IntersectionGeometryParams>({
  center: { x: 0, y: 0 },
  centerRadius: 100,
  scale: 1,
  roads: [
    {
      id: 'road-0',
      angle: 0,
      length: 100,
      groupDividerWidth: 0.4,
      entrance: {
        id: 'road-0-entrance',
        lanes: [
          {
            id: 'road-0-entrance-0',
            width: 3.5,
            dividerWidth: 0.2,
          },
        ],
      },
      exit: {
        id: 'road-0-exit',
        lanes: [
          {
            id: 'road-0-exit-0',
            width: 3.5,
            dividerWidth: 0.2,
          },
          {
            id: 'road-0-exit-1',
            width: 3.5,
            dividerWidth: 0.2,
          },
        ],
      },
    },
    {
      id: 'road-1',
      angle: 90,
      length: 100,
      groupDividerWidth: 0.4,
      entrance: {
        id: 'road-1-entrance',
        lanes: [
          {
            id: 'road-1-entrance-0',
            width: 3.5,
            dividerWidth: 0.2,
          },
          {
            id: 'road-1-entrance-1',
            width: 3.5,
            dividerWidth: 0.2,
          },
        ],
      },
      exit: {
        id: 'road-1-exit',
        lanes: [
          {
            id: 'road-1-exit-0',
            width: 3.5,
            dividerWidth: 0.2,
          },
          {
            id: 'road-1-exit-1',
            width: 3.5,
            dividerWidth: 0.2,
          },
        ],
      },
    },
    {
      id: 'road-2',
      angle: 180,
      length: 100,
      groupDividerWidth: 0.4,
      entrance: {
        id: 'road-2-entrance',
        lanes: [
          {
            id: 'road-2-entrance-0',
            width: 3.5,
            dividerWidth: 0.2,
          },
          {
            id: 'road-2-entrance-1',
            width: 3.5,
            dividerWidth: 0.2,
          },
        ],
      },
      exit: {
        id: 'road-2-exit',
        lanes: [
          {
            id: 'road-2-exit-0',
            width: 3.5,
            dividerWidth: 0.2,
          },
          {
            id: 'road-2-exit-1',
            width: 3.5,
            dividerWidth: 0.2,
          },
        ],
      },
    },
    {
      id: 'road-3',
      angle: 270,
      length: 100,
      groupDividerWidth: 0.4,
      entrance: {
        id: 'road-3-entrance',
        lanes: [
          {
            id: 'road-3-entrance-0',
            width: 3.5,
            dividerWidth: 0.2,
          },
        ],
      },
      exit: {
        id: 'road-3-exit',
        lanes: [
          {
            id: 'road-3-exit-0',
            width: 3.5,
            dividerWidth: 0.2,
          },
        ],
      },
    },
  ],
})
</script>

<style scoped>
.index-page {
  display: flex;
  gap: 20px;
  height: 100%;
}
</style>
