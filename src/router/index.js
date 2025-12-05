import { createRouter, createWebHistory } from 'vue-router'

// 路由配置
const routes = [
    {
        path: '/',
        name: 'Main',
        component: () => import('../views/Layout.vue'),
        children: [
            {
                path: '',
                name: 'Home',
                component: () => import('../views/Home.vue'),
                meta: { title: '首页' }
            },
            {
                path: 'knowledge',
                name: 'Knowledge',
                component: () => import('../views/knowledge/Index.vue'),
                meta: { title: '食品知识库' }
            },
            {
                path: 'knowledge/detail/:id',
                name: 'KnowledgeDetail',
                component: () => import('../views/knowledge/Detail.vue'),
                meta: { title: '知识详情' }
            },
            {
                path: 'knowledge/submit',
                name: 'KnowledgeSubmit',
                component: () => import('../views/knowledge/Submit.vue'),
                meta: { title: '发布知识文章', requireAuth: true }
            },
            {
                path: 'knowledge/my-articles',
                name: 'MyArticles',
                component: () => import('../views/knowledge/MyArticles.vue'),
                meta: { title: '我的文章', requireAuth: true }
            },
            {
                path: 'learning',
                name: 'Learning',
                component: () => import('../views/learning/Index.vue'),
                meta: { title: '在线学习' }
            },
            {
                path: 'learning/video/:id',
                name: 'VideoDetail',
                component: () => import('../views/learning/VideoDetail.vue'),
                meta: { title: '视频学习' }
            },
            {
                path: 'learning/article/:id',
                name: 'ArticleDetail',
                component: () => import('../views/learning/ArticleDetail.vue'),
                meta: { title: '文章阅读' }
            },
            {
                path: 'learning/quiz/:id',
                name: 'QuizDetail',
                component: () => import('../views/learning/QuizDetail.vue'),
                meta: { title: '在线答题' }
            },
            {
                path: 'learning/quiz/result/:recordId',
                name: 'QuizResult',
                component: () => import('../views/learning/QuizResult.vue'),
                meta: { title: '答题详情' }
            },
            {
                path: 'news',
                name: 'News',
                component: () => import('../views/news/Index.vue'),
                meta: { title: '新闻与辟谣' }
            },
            {
                path: 'news/detail/:id',
                name: 'NewsDetail',
                component: () => import('../views/news/Detail.vue'),
                meta: { title: '新闻详情' }
            },
            {
                path: 'forum',
                name: 'Forum',
                component: () => import('../views/forum/Index.vue'),
                meta: { title: '用户论坛' }
            },
            {
                path: 'personal',
                name: 'Personal',
                component: () => import('../views/personal/Index.vue'),
                meta: { title: '个人中心', requireAuth: true }
            }
        ]
    },
    {
        path: '/login',
        name: 'Login',
        component: () => import('../views/Login.vue'),
        meta: { title: '登录' }
    },
    {
        path: '/register',
        name: 'Register',
        component: () => import('../views/Register.vue'),
        meta: { title: '注册' }
    },
    {
        path: '/admin',
        name: 'Admin',
        component: () => import('../views/admin/Layout.vue'),
        redirect: '/admin/dashboard',
        meta: { requireAuth: true, requireAdmin: true },
        children: [
            {
                path: 'dashboard',
                name: 'Dashboard',
                component: () => import('../views/admin/Dashboard.vue'),
                meta: { title: '管理控制台', requireAuth: true, requireAdmin: true }
            },
            {
                path: 'users',
                name: 'UserManagement',
                component: () => import('../views/admin/UserManagement.vue'),
                meta: { title: '用户管理', requireAuth: true, requireAdmin: true }
            },
            {
                path: 'content',
                name: 'ContentManagement',
                component: () => import('../views/admin/ContentManagement.vue'),
                meta: { title: '内容审核', requireAuth: true, requireAdmin: true }
            },
            {
                path: 'announcements',
                name: 'AnnouncementManagement',
                component: () => import('../views/admin/AnnouncementManagement.vue'),
                meta: { title: '公告管理', requireAuth: true, requireAdmin: true }
            },
            {
                path: 'statistics',
                name: 'Statistics',
                component: () => import('../views/admin/Statistics.vue'),
                meta: { title: '数据统计', requireAuth: true, requireAdmin: true }
            },
            {
                path: 'knowledge',
                name: 'KnowledgeManagement',
                component: () => import('../views/admin/KnowledgeManagement.vue'),
                meta: { title: '知识库管理', requireAuth: true, requireAdmin: true }
            },
            {
                path: 'news',
                name: 'NewsManagement',
                component: () => import('../views/admin/NewsManagement.vue'),
                meta: { title: '新闻管理', requireAuth: true, requireAdmin: true }
            },
            {
                path: 'learning',
                name: 'LearningManagement',
                component: () => import('../views/admin/LearningManagement.vue'),
                meta: { title: '学习内容管理', requireAuth: true, requireAdmin: true }
            },
            {
                path: 'learning-records',
                name: 'LearningRecordManagement',
                component: () => import('../views/admin/LearningRecordManagement.vue'),
                meta: { title: '学习记录管理', requireAuth: true, requireAdmin: true }
            }
        ]
    },
    {
        path: '/:pathMatch(.*)*',
        name: 'NotFound',
        component: () => import('../views/NotFound.vue'),
        meta: { title: '页面未找到' }
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 权限控制路由守卫
router.beforeEach((to) => {
  // 设置页面标题
  document.title = to.meta.title ? `${to.meta.title} - 高校食品安全科普系统` : '高校食品安全科普系统'
  
  // 检查需要登录的路由
  if (to.meta.requireAuth) {
    const token = localStorage.getItem('token')
    if (!token) {
      return { path: '/login', query: { redirect: to.fullPath } }
    }
    
    // 检查管理员权限
    if (to.meta.requireAdmin) {
      const userRole = localStorage.getItem('userRole')
      if (userRole !== 'admin') {
        ElMessage.warning('您没有管理员权限')
        return { path: '/' }
      }
    }
  }
  
  return true
})

export default router