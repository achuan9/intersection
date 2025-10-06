<template>
  <!-- Header -->
  <el-header class="app-header"> Intersection Geometry Algorithm </el-header>

  <!-- Main Content -->
  <el-main class="app-main">
    <Index />
  </el-main>
</template>

<script setup lang="ts">
import Index from './views/Index.vue'
</script>

<style>
#app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: var(--el-bgColor);
}
.app-header {
  display: flex;
  align-items: center;
  height: 60px;
  color: var(--el-color-white);
  background-color: var(--el-color-primary);
}
.app-main {
}
</style>
