import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/dist/index.css'
import './styles/globals.css'
import './styles/element-plus-override.css'

// 应用启动时清理旧的登录状态（仅在开发模式下）
if (import.meta.env.DEV) {
  // 检查是否需要强制清除登录状态
  const shouldClearAuth = sessionStorage.getItem('clearAuthOnNextLoad')
  if (shouldClearAuth) {
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    localStorage.removeItem('userRole')
    localStorage.removeItem('isGuest')
    localStorage.removeItem('rememberUsername')
    sessionStorage.removeItem('clearAuthOnNextLoad')
    console.log('已清除登录状态')
  }
}

const app = createApp(App)

// 确保路由插件最先安装
app.use(router)
app.use(ElementPlus)

// 全局错误处理
app.config.errorHandler = (err) => {
  console.error('Vue error:', err)
}

// 确保路由就绪后再挂载
router.isReady().then(() => {
  app.mount('#app')
}).catch(err => {
  console.error('Router init failed:', err)
  // 降级处理：即使路由失败也渲染应用
  app.mount('#app')
})