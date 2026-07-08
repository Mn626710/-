<script setup lang="ts">
import './assets/main.css'
import { RouterView } from 'vue-router'

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.log(`[App] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[App] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[App] ${message}`, error);
  }
};

log.info('应用初始化');
</script>

<template>
  <div class="app-container">
    <RouterView />
  </div>
</template>

<style scoped>
.app-container {
  min-height: 100vh;
  width: 100%;
}
</style>