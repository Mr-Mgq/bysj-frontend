<template>
  <div class="admin-layout">
    <!-- 侧边导航 -->
    <div class="sidebar">
      <div class="logo">
        <h2>高校食品安全科普系统</h2>
        <p>后台管理</p>
      </div>

      <el-menu :default-active="activeMenu" class="nav-menu" router>
        <el-menu-item v-for="item in navItems" :key="item.path" :index="item.path">
          <el-icon>
            <component :is="item.iconComponent" />
          </el-icon>
          <span>{{ item.name }}</span>
        </el-menu-item>
      </el-menu>

      <div class="user-info">
        <el-dropdown>
          <span class="user-dropdown">
            <el-avatar :size="40" :src="userInfo.avatar || 'https://via.placeholder.com/40'" />
            <span>{{ userInfo.username || '管理员' }}</span>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="goToFrontend">返回前台</el-dropdown-item>
              <el-dropdown-item @click="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <router-view />
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted} from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Monitor,
  DataAnalysis,
  DocumentChecked,
  Bell,
  User,
  Document,
  Reading
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

// 导航菜单
const navItems = [
  { path: '/admin/dashboard', name: '管理控制台', iconComponent: Monitor },
  { path: '/admin/statistics', name: '数据统计', iconComponent: DataAnalysis },
  { path: '/admin/content', name: '内容审核', iconComponent: DocumentChecked },
  { path: '/admin/announcements', name: '公告管理', iconComponent: Bell },
  { path: '/admin/users', name: '用户管理', iconComponent: User },
  { path: '/admin/knowledge', name: '食品知识库', iconComponent: DataAnalysis },
  { path: '/admin/news', name: '新闻管理', iconComponent: Document },
  { path: '/admin/learning', name: '学习内容管理', iconComponent: Reading },
  { path: '/admin/learning-records', name: '学习记录管理', iconComponent: Document }
]

// 当前激活的菜单
const activeMenu = computed(() => {
  return route.path
})

// 用户信息
const userInfo = ref({
  username: '',
  avatar: 'https://via.placeholder.com/40'
})

// 初始化用户信息
const token = localStorage.getItem('token')
if (token) {
  const storedUserInfo = localStorage.getItem('userInfo')
  if (storedUserInfo) {
    userInfo.value = { ...userInfo.value, ...JSON.parse(storedUserInfo) }
  }
} else {
  // 确保未登录时清除所有用户相关数据
  localStorage.removeItem('token')
  localStorage.removeItem('userInfo')
  localStorage.removeItem('userRole')
  localStorage.removeItem('isGuest')
  userInfo.value = { username: '', avatar: 'https://via.placeholder.com/40' }
}

// 退出登录
const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('userInfo')
  ElMessage.success('退出登录成功')
  router.push('/login')
}

// 返回前台
const goToFrontend = () => {
  router.push('/')
}
// 在 created 或 mounted 钩子中添加
onMounted(() => {
  console.log('用户信息:', userInfo.value)
  console.log('当前路由:', route.path)
  console.log('激活菜单:', activeMenu.value)
})


</script>


<style scoped>
.admin-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
}

.sidebar {
  width: 20  0px;
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  color: white;
  display: flex;
  flex-direction: column;
  box-shadow: 4px 0 15px -3px rgba(0, 0, 0, 0.1);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.logo {
  padding: 25px 20px;
  text-align: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.logo h2 {
  font-size: 20px;
  margin: 0 0 8px;
  color: white;
  font-weight: 600;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.logo p {
  font-size: 14px;
  margin: 0;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 500;
}

.nav-menu {
  flex: 1;
  border-right: none;
  background-color: transparent;
  padding: 15px 0;
}

.nav-menu:deep(.el-menu-item) {
  color: rgba(255, 255, 255, 0.8);
  height: 50px;
  line-height: 50px;
  margin: 5px 10px;
  border-radius: 8px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-weight: 500;
}

.nav-menu:deep(.el-menu-item.is-active) {
  color: white;
  background: rgba(255, 255, 255, 0.2) !important;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 15px -3px rgba(0, 0, 0, 0.1);
  transform: translateX(4px);
}

.nav-menu:deep(.el-menu-item:hover) {
  background: rgba(255, 255, 255, 0.15) !important;
  transform: translateX(2px);
}

.nav-menu:deep(.el-icon) {
  color: inherit;
  font-size: 18px;
}

.user-info {
  padding: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.user-dropdown {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  color: white;
  padding: 8px 12px;
  border-radius: 8px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.user-dropdown:hover {
  background: rgba(255, 255, 255, 0.1);
}

.user-dropdown:deep(.el-avatar) {
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.main-content {
  flex: 1;
  overflow: auto;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  padding: 20px;
}

@media (max-width: 768px) {
  .sidebar {
    width: 200px;
    transform: translateX(-100%);
  }
  
  .sidebar.active {
    transform: translateX(0);
  }
}
</style>