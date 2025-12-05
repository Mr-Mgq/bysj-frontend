<template>
  <div class="layout-container">
    <!-- 顶部导航栏 -->
    <el-header class="header">
      <div class="logo">
        <img src="../assets/logo.png" alt="Logo" class="logo-img" />
        <!-- 折叠时隐藏标题 -->
        <h1>高校食品安全科普系统</h1>
      </div>
      <div class="user-info">
        <template v-if="isLoggedIn && userInfo.username">
          <!-- 显眼的管理按钮（仅管理员可见） -->
          <!-- <el-button 
            v-if="userInfo.role === 'admin'" 
            type="warning" 
            @click="goToAdmin"
            class="admin-btn"
          >
            <el-icon><Setting /></el-icon>
            <span>后台管理</span>
          </el-button> -->
          
          <el-dropdown>
            <span class="user-dropdown">
              <!-- 用户头像 -->
              <el-avatar :size="32" :src="userInfo.avatar" />
              <!-- 用户名 -->
              {{ userInfo.username || '用户' }}
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="router.push('/personal')">个人中心</el-dropdown-item>
                <el-dropdown-item v-if="userInfo.role === 'admin'" @click="goToAdmin">管理后台</el-dropdown-item>
                <el-dropdown-item @click="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <template v-else>
          <el-button type="primary" @click="router.push('/login')">登录</el-button>
          <el-button @click="router.push('/register')">注册</el-button>
          <!-- 开发模式下的清除登录状态按钮 -->
          <!-- <el-button v-if="isDevelopment" type="warning" @click="clearAuthState" size="small">
            清除登录状态
          </el-button> -->
        </template>
      </div>
    </el-header>

    <!-- 主要内容区域 -->
    <el-container class="main-container">
      <!-- 侧边导航 -->
      <el-aside :width="isCollapse ? '85px' : '170px'" class="aside">
        <!-- 折叠按钮 -->
        <div class="collapse-btn" @click="toggleCollapse">
          <el-icon :class="{ rotated: isCollapse }" style="font-size: 30px;">
            <Fold />
          </el-icon>
        </div>

        <el-menu :default-active="activeMenu" class="nav-menu" router :collapse="isCollapse">
          <el-menu-item v-for="item in navItems" :key="item.path" :index="item.path">
            <el-icon>
              <component :is="item.icon" />
            </el-icon>
            <span>{{ item.name }}</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <!-- 内容区域 -->
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>

    <!-- 页脚 -->
    <el-footer class="footer">
      <p>© {{ new Date().getFullYear() }} 高校食品安全科普系统 - 版权所有</p>
    </el-footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  House,
  Reading,
  VideoPlay,
  ChatDotRound,
  Bell,
  User,
  Fold,
  Setting,
  ArrowDown,
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

// 折叠状态
const isCollapse = ref(false)
const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

// 导航菜单
const navItems = [
  { name: '首页', path: '/', icon: House },
  { name: '食品知识库', path: '/knowledge', icon: Reading },
  { name: '在线学习', path: '/learning', icon: VideoPlay },
  { name: '新闻与辟谣', path: '/news', icon: Bell },
  { name: '用户论坛', path: '/forum', icon: ChatDotRound },
  // { name: '个人中心', path: '/personal', icon: User }
]

// 当前激活的菜单
const activeMenu = computed(() => {
  return '/' + route.path.split('/')[1]
})

// 用户信息
const userInfo = ref({})
const isLoggedIn = computed(() => !!localStorage.getItem('token'))

// 初始化用户信息
const initUserInfo = () => {
  if (isLoggedIn.value) {
    const storedUserInfo = localStorage.getItem('userInfo')
    if (storedUserInfo) {
      userInfo.value = JSON.parse(storedUserInfo)
      console.log('userInfo:', userInfo.value)
    }
  } else {
    // 确保未登录时清除所有用户相关数据
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    localStorage.removeItem('userRole')
    localStorage.removeItem('isGuest')
    userInfo.value = {}
  }
}

// 初始化用户信息
initUserInfo()

// 监听用户信息更新事件
const handleUserInfoUpdate = (event) => {
  if (event.detail && event.detail.userInfo) {
    userInfo.value = event.detail.userInfo
    localStorage.setItem('userInfo', JSON.stringify(event.detail.userInfo))
  }
}

// 组件挂载时添加事件监听
onMounted(() => {
  window.addEventListener('userInfoUpdated', handleUserInfoUpdate)
})

// 组件卸载时移除事件监听
onUnmounted(() => {
  window.removeEventListener('userInfoUpdated', handleUserInfoUpdate)
})

// 退出登录
const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('userInfo')
  localStorage.removeItem('userRole')
  localStorage.removeItem('isGuest')
  router.push('/login')
}

// 清除登录状态（开发模式使用）
const clearAuthState = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('userInfo')
  localStorage.removeItem('userRole')
  localStorage.removeItem('isGuest')
  localStorage.removeItem('rememberUsername')
  sessionStorage.setItem('clearAuthOnNextLoad', 'true')
  window.location.reload()
}

// 检查是否为开发环境
const isDevelopment = import.meta.env.DEV

// 跳转到管理后台
const goToAdmin = () => {
  router.push('/admin')
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
}

.header {
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  box-shadow: 0 4px 20px rgba(30, 136, 229, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 68px;
  border-bottom: 1px solid rgba(30, 136, 229, 0.1);
  backdrop-filter: blur(10px);
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-img {
  height: 44px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(30, 136, 229, 0.2);
  transition: transform 0.3s ease;
}

.logo-img:hover {
  transform: scale(1.05);
}

.logo h1 {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
  background: linear-gradient(135deg, #1E88E5 0%, #26A69A 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: -0.5px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.admin-btn {
  margin-right: 12px;
}

.admin-btn .el-icon {
  margin-right: 6px;
}

.user-dropdown {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 12px;
  transition: all 0.3s ease;
  background: rgba(30, 136, 229, 0.05);
  border: 1px solid rgba(30, 136, 229, 0.1);
}

.user-dropdown:hover {
  background: rgba(30, 136, 229, 0.1);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(30, 136, 229, 0.15);
}

.main-container {
  flex: 1;
  overflow: hidden;
  display: flex;
}

.aside {
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  border-right: 1px solid rgba(30, 136, 229, 0.08);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow-x: hidden;
  box-shadow: 4px 0 20px rgba(30, 136, 229, 0.06);
}

.collapse-btn {
  text-align: center;
  padding: 16px 0;
  cursor: pointer;
  border-bottom: 1px solid rgba(30, 136, 229, 0.08);
  background: rgba(30, 136, 229, 0.02);
  transition: all 0.3s ease;
  position: relative;
}

.collapse-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, #1E88E5 0%, #26A69A 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.collapse-btn:hover::before {
  opacity: 1;
}

.collapse-btn:hover {
  background: rgba(30, 136, 229, 0.05);
}

.collapse-btn .el-icon {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  color: #64748b;
  font-size: 18px;
  padding: 8px;
  border-radius: 8px;
  background: rgba(30, 136, 229, 0.05);
}

.collapse-btn:hover .el-icon {
  color: #1E88E5;
  background: rgba(30, 136, 229, 0.1);
  transform: scale(1.1);
}

.collapse-btn .rotated {
  transform: rotate(180deg);
}

.nav-menu {
  border-right: none;
  background: transparent;
  padding: 16px 0;
}

.nav-menu .el-menu-item {
  height: 52px;
  line-height: 52px;
  margin: 0 12px 4px 12px;
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  color: #64748b;
  font-weight: 500;
  position: relative;
  overflow: hidden;
}

.nav-menu .el-menu-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 0;
  background: linear-gradient(180deg, #1E88E5 0%, #26A69A 100%);
  border-radius: 0 4px 4px 0;
  transition: all 0.3s ease;
}

.nav-menu .el-menu-item:hover {
  width: 90%;
  background: rgba(30, 136, 229, 0.08);
  color: #1E88E5;
  transform: translateX(4px);
  box-shadow: 0 4px 12px rgba(30, 136, 229, 0.1);
}

.nav-menu .el-menu-item:hover::before {
  height: 24px;
}

.nav-menu .el-menu-item.is-active {
  width: 90%;
  background: linear-gradient(135deg, rgba(30, 136, 229, 0.12) 0%, rgba(38, 166, 154, 0.12) 100%);
  color: #1E88E5;
  font-weight: 600;
  box-shadow: 0 4px 16px rgba(30, 136, 229, 0.15);
}

.nav-menu .el-menu-item.is-active::before {
  height: 32px;
}

.nav-menu .el-menu-item .el-icon {
  margin-right: 12px;
  font-size: 18px;
  transition: all 0.3s ease;
}

.nav-menu .el-menu-item:hover .el-icon {
  transform: scale(1.1);
  color: #1E88E5;
}

.nav-menu .el-menu-item.is-active .el-icon {
  color: #1E88E5;
  transform: scale(1.15);
}

/* 折叠状态下的样式优化 */
.aside:not(.el-aside--collapse) .nav-menu .el-menu-item {
  padding-left: 20px !important;
}

.aside.el-aside--collapse .nav-menu .el-menu-item {
  padding: 0 !important;
  justify-content: center;
  margin: 0 8px 4px 8px;
}

.aside.el-aside--collapse .nav-menu .el-menu-item span {
  display: none;
}

.aside.el-aside--collapse .nav-menu .el-menu-item .el-icon {
  margin-right: 0;
}

.main-content {
  padding: 24px;
  overflow-y: auto;
  background: #ffffff;
  border-radius: 16px 0 0 0;
  margin: 12px 12px 12px 0;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
}

.footer {
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  text-align: center;
  color: #64748b;
  font-size: 14px;
  padding: 20px 0;
  border-top: 1px solid rgba(30, 136, 229, 0.08);
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header {
    padding: 0 16px;
    height: 60px;
  }
  
  .logo h1 {
    font-size: 16px;
  }
  
  .aside {
    position: fixed;
    top: 60px;
    left: 0;
    height: calc(100vh - 60px);
    z-index: 1000;
    transform: translateX(-100%);
    transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  .aside.mobile-open {
    transform: translateX(0);
  }
  
  .main-content {
    margin: 8px;
    border-radius: 12px;
  }
}

/* 滚动条美化 */
.main-content::-webkit-scrollbar {
  width: 6px;
}

.main-content::-webkit-scrollbar-track {
  background: rgba(30, 136, 229, 0.05);
  border-radius: 3px;
}

.main-content::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #1E88E5 0%, #26A69A 100%);
  border-radius: 3px;
}

.main-content::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #1976D2 0%, #00897B 100%);
}
</style>
