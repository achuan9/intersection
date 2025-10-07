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
          <el-slider v-model="params.centerRadius" :min="0" :max="1000" :step="5" />
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { IntersectionModel } from '../core/renderer'

const params = defineModel<IntersectionModel>('modelValue', { required: true })
</script>

<style scoped></style>
