<template>
  <div class="app-container">
    <el-config-provider>
      <router-view />
    </el-config-provider>
  </div>
</template>

<script setup>
import { provide } from 'vue'
import { ElMessage } from 'element-plus'

// 全局消息提示函数
provide('showMessage', (message, type = 'success') => {
  ElMessage({ message, type, duration: 2000 })
})
</script>

<style>
/* 确保基础样式 */
html, body, #app, .app-container {
  margin: 0;
  padding: 0;
  width: 100%;
  min-height: 100vh;
}
</style>

<style>
/* 强制重置基础样式 */
* {
  box-sizing: border-box;
}
html, body, #app {
  margin: 0;
  padding: 0;
  height: 100vh;
  width: 100vw;
  overflow: auto;
}
.app-container {
  min-height: 100%;
}
</style>