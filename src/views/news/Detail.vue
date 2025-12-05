<template>
  <div class="news-detail-container">
    <!-- 面包屑导航 -->
    <el-breadcrumb separator="/" class="breadcrumb">
      <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ name: 'News' }">新闻与辟谣</el-breadcrumb-item>
      <el-breadcrumb-item>新闻详情</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="10" animated />
    </div>

    <!-- 新闻详情内容 -->
    <div v-else-if="newsDetail" class="news-content">
      <!-- 新闻标题区域 -->
      <div class="news-header">
        <el-tag v-if="newsDetail.type === 'official'" type="primary" size="large">官方新闻</el-tag>
        <el-tag v-else type="warning" size="large">谣言辟谣</el-tag>
        <h1 class="news-title">{{ newsDetail.title }}</h1>
        <div class="news-meta">
          <span class="meta-item">
            <el-icon><User /></el-icon>
            来源：{{ newsDetail.source }}
          </span>
          <span class="meta-item">
            <el-icon><Calendar /></el-icon>
            发布日期：{{ formatDate(newsDetail.publish_date) }}
          </span>
          <span class="meta-item">
            <el-icon><View /></el-icon>
            阅读量：{{ newsDetail.view_count }}
          </span>
        </div>
      </div>

      <!-- 新闻内容 -->
      <div class="news-body">
        <div class="content" v-html="newsDetail.content"></div>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <el-button type="primary" @click="goBack">
          <el-icon><ArrowLeft /></el-icon>
          返回列表
        </el-button>
        <el-button @click="shareNews" plain>
          <el-icon><Share /></el-icon>
          分享
        </el-button>
      </div>
    </div>

    <!-- 错误状态 -->
    <div v-else class="error-container">
      <el-result icon="error" title="新闻不存在" sub-title="请检查新闻ID是否正确">
        <template #extra>
          <el-button type="primary" @click="goBack">返回新闻列表</el-button>
        </template>
      </el-result>
    </div>

    <!-- 相关新闻推荐 -->
    <div v-if="!loading && newsDetail" class="related-news">
      <h3 class="section-title">相关推荐</h3>
      <div class="related-list">
        <el-card 
          v-for="news in relatedNews" 
          :key="news.id" 
          class="related-card"
          @click="viewRelatedNews(news.id)"
        >
          <div class="related-header">
            <el-tag v-if="news.type === 'official'" type="primary" size="small">官方</el-tag>
            <el-tag v-else type="warning" size="small">辟谣</el-tag>
            <h4 class="related-title">{{ news.title }}</h4>
          </div>
          <div class="related-summary">{{ news.summary }}</div>
          <div class="related-meta">
            <span>{{ formatDate(news.publish_date) }}</span>
            <span>阅读量：{{ news.view_count }}</span>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  User, 
  Calendar, 
  View, 
  ArrowLeft, 
  Share 
} from '@element-plus/icons-vue'
import NewsAPI from '@/api/news'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const newsDetail = ref(null)
const relatedNews = ref([])

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 获取新闻详情
const fetchNewsDetail = async () => {
  try {
    loading.value = true
    const newsId = route.params.id
    
    if (!newsId) {
      throw new Error('新闻ID不存在')
    }

    // 获取新闻详情
    const response = await NewsAPI.getNewsDetail(newsId)
    
    if (response.data.success) {
      newsDetail.value = response.data.data
      
      // 增加阅读量
      await NewsAPI.incrementViewCount(newsId)
      
      // 获取相关新闻（同类型的其他新闻）
      await fetchRelatedNews()
    } else {
      throw new Error('获取新闻详情失败')
    }
  } catch (error) {
    console.error('获取新闻详情失败:', error)
    ElMessage.error('获取新闻详情失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 获取相关新闻
const fetchRelatedNews = async () => {
  try {
    const response = await NewsAPI.getNewsList({
      page: 1,
      pageSize: 4,
      type: newsDetail.value?.type
    })
    
    if (response.data.success) {
      // 过滤掉当前新闻
      relatedNews.value = response.data.data
        .filter(news => news.id !== parseInt(route.params.id))
        .slice(0, 3) // 只显示3条相关新闻
    }
  } catch (error) {
    console.error('获取相关新闻失败:', error)
  }
}

// 查看相关新闻
const viewRelatedNews = (newsId) => {
  router.push(`/news/detail/${newsId}`)
}

// 返回新闻列表
const goBack = () => {
  router.push({ name: 'News' })
}

// 分享新闻
const shareNews = () => {
  if (navigator.share) {
    navigator.share({
      title: newsDetail.value.title,
      text: newsDetail.value.summary,
      url: window.location.href
    })
  } else {
    // 复制链接到剪贴板
    navigator.clipboard.writeText(window.location.href)
    ElMessage.success('链接已复制到剪贴板')
  }
}

// 页面加载时获取新闻详情
onMounted(() => {
  fetchNewsDetail()
})

// 监听路由参数变化
import { watch } from 'vue'
watch(
  () => route.params.id,
  (newId) => {
    if (newId) {
      fetchNewsDetail()
    }
  }
)
</script>

<style scoped>
.news-detail-container {
  margin: 0 auto;
  padding: 30px;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  min-height: calc(100vh - 60px);
}

.breadcrumb {
  margin-bottom: 30px;
  background: white;
  padding: 16px 20px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

:deep(.el-breadcrumb__inner) {
  color: #6b7280;
  transition: color 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.el-breadcrumb__inner:hover) {
  color: #10b981;
}

:deep(.el-breadcrumb__inner.is-link) {
  font-weight: 500;
}

.loading-container {
  padding: 60px 0;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.news-content {
  background: #fff;
  border-radius: 16px;
  padding: 50px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
}

.news-header {
  text-align: center;
  margin-bottom: 50px;
  border-bottom: 2px solid #f3f4f6;
  padding-bottom: 40px;
}

.news-title {
  font-size: 40px;
  font-weight: 600;
  color: #1f2937;
  margin: 25px 0;
  line-height: 1.3;
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.news-meta {
  display: flex;
  justify-content: center;
  gap: 40px;
  margin-top: 25px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #6b7280;
  font-size: 15px;
  font-weight: 500;
  padding: 8px 16px;
  background: #f9fafb;
  border-radius: 8px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.meta-item:hover {
  background: linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%);
  color: #10b981;
  transform: translateY(-2px);
}

:deep(.el-icon) {
  color: #10b981;
}

.news-body {
  margin: 50px 0;
}

.content {
  font-size: 17px;
  line-height: 1.8;
  color: #374151;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}

.content :deep(p) {
  margin-bottom: 1.8em;
  text-align: justify;
}

.content :deep(h2) {
  font-size: 28px;
  font-weight: 600;
  margin: 40px 0 20px;
  color: #1f2937;
  border-left: 4px solid #10b981;
  padding-left: 16px;
  background: linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%);
  padding: 20px;
  border-radius: 8px;
}

.content :deep(h3) {
  font-size: 22px;
  font-weight: 600;
  margin: 35px 0 18px;
  color: #1f2937;
  border-bottom: 2px solid #e5e7eb;
  padding-bottom: 8px;
}

.content :deep(ul), .content :deep(ol) {
  margin: 1.5em 0;
  padding-left: 2.5em;
}

.content :deep(li) {
  margin: 0.8em 0;
  position: relative;
}

.content :deep(ul li)::before {
  content: '•';
  color: #10b981;
  font-weight: bold;
  position: absolute;
  left: -1em;
}

.content :deep(ol) {
  counter-reset: item;
}

.content :deep(ol li)::before {
  content: counter(item) '.';
  counter-increment: item;
  color: #10b981;
  font-weight: bold;
  position: absolute;
  left: -1.5em;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 25px;
  margin-top: 50px;
  padding-top: 40px;
  border-top: 2px solid #f3f4f6;
}

:deep(.el-button) {
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 12px 24px;
}

:deep(.el-button--primary) {
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  border: none;
}

:deep(.el-button--primary:hover) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(16, 185, 129, 0.3);
}

:deep(.el-button--default:hover) {
  border-color: #10b981;
  color: #10b981;
  transform: translateY(-2px);
}

.error-container {
  margin: 100px 0;
  background: white;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.related-news {
  margin-top: 30px;
}

.section-title {
  font-size: 28px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 3px solid;
  border-image: linear-gradient(135deg, #10b981 0%, #3b82f6 100%) 1;
  text-align: center;
}

.related-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 25px;
}

.related-card {
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  border: none;
  border-radius: 12px;
  overflow: hidden;
}

.related-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 40px rgba(16, 185, 129, 0.2);
}

:deep(.el-card__body) {
  padding: 25px;
}

.related-header {
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.related-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  line-height: 1.4;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.related-summary {
  font-size: 14px;
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 15px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.related-meta {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #9ca3af;
  font-weight: 500;
}

/* 动画效果 */
.news-content {
  animation: fadeInUp 0.8s ease-out;
}

.related-card {
  animation: fadeInUp 0.6s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .news-detail-container {
    padding: 20px 15px;
  }
  
  .news-content {
    padding: 30px 20px;
  }
  
  .news-title {
    font-size: 28px;
  }
  
  .news-meta {
    flex-direction: column;
    gap: 15px;
  }
  
  .meta-item {
    justify-content: center;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 15px;
  }
  
  .related-list {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .section-title {
    font-size: 24px;
  }
}

@media (max-width: 480px) {
  .news-title {
    font-size: 24px;
  }
  
  .content {
    font-size: 16px;
  }
  
  .content :deep(h2) {
    font-size: 22px;
  }
  
  .content :deep(h3) {
    font-size: 20px;
  }
}
</style>