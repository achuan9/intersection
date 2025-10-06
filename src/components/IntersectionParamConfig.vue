<template>
  <div class="param-config">
    <!-- 基础参数 -->
    <el-card>
      <el-form :model="params" label-width="120px">
        <el-form-item label="路口中心点">
          <el-input v-model="params.center.x" />
          <el-input v-model="params.center.y" />
        </el-form-item>
        <el-form-item label="路口半径">
          <el-slider v-model="params.centerRadius" :min="50" :max="1000" :step="5" />
        </el-form-item>
        <el-form-item label="缩放因子">
          <el-slider v-model="params.scale" :min="1" :max="100" :step="1" />
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { IntersectionGeometryParams } from '../core/geometry'

const params = defineModel<IntersectionGeometryParams>('modelValue', { required: true })
</script>

<style scoped>
</style>
