<template>
  <div class="article-detail-container">
    <div class="article-header">
      <el-button type="primary" @click="$router.back()" class="back-btn">
        <!-- <el-icon><ArrowLeft /></el-icon> -->
        < 返回
      </el-button>
      <h1>{{ articleInfo.title }}</h1>
    </div>

    <div class="article-content">
      <div class="article-meta">
        <div class="meta-item">
          <el-icon><User /></el-icon>
          <span>{{ articleInfo.author }}</span>
        </div>
        <div class="meta-item">
          <el-icon><View /></el-icon>
          <span>{{ articleInfo.viewCount }} 次阅读</span>
        </div>

        <div class="meta-item">
          <el-icon><Calendar /></el-icon>
          <span>{{ articleInfo.publishDate }}</span>
        </div>
      </div>

      <div class="article-body" v-html="articleInfo.content" ref="articleBody">
      </div>

      <div class="progress-info" v-if="progressPercentage > 0">
        <el-progress 
          :percentage="progressPercentage" 
          :show-text="false"
          class="progress-bar" />
        <span class="progress-text">已阅读 {{ progressPercentage }}%</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { getContentDetail, updateLearningProgress } from '@/api/learning'
import { ArrowLeft, User, View, Clock, Calendar } from '@element-plus/icons-vue'

const route = useRoute()
const articleBody = ref(null)

const articleInfo = reactive({
  id: 0,
  title: '',
  content: '',
  author: '',
  viewCount: 0,
  readTime: '',
  publishDate: ''
})

const progressPercentage = ref(0)
let scrollObserver = null

// 获取文章详情
const fetchArticleDetail = async () => {
  try {
    const response = await getContentDetail(route.params.id)
    console.log('文章详情API响应:', response.data)
    if (response.data.success) {
      const data = response.data.data
      console.log('文章数据详情:', data)
      console.log('文章内容:', data.detail?.content)
      Object.assign(articleInfo, {
        id: data.id,
        title: data.title,
        content: data.content || '',
        author: data.author,
        viewCount: data.view_count,
        publishDate: data.publish_date
      })
      console.log('articleInfo内容:', articleInfo.content)
    }
  } catch (error) {
    console.error('获取文章详情失败:', error)
  }
}

// 监听滚动进度
const setupScrollObserver = () => {
  if (!articleBody.value) return

  scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const scrollTop = articleBody.value.scrollTop
        const scrollHeight = articleBody.value.scrollHeight
        const clientHeight = articleBody.value.clientHeight
        
        if (scrollHeight > clientHeight) {
          const percentage = Math.round((scrollTop / (scrollHeight - clientHeight)) * 100)
          progressPercentage.value = Math.min(percentage, 100)
          
          // 每10%更新一次进度到服务器
          if (percentage % 10 === 0) {
            updateArticleProgress(percentage, percentage >= 90)
          }
        }
      }
    })
  }, {
    threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]
  })

  scrollObserver.observe(articleBody.value)
}

// 更新文章阅读进度到服务器
const updateArticleProgress = async (percentage, completed = false) => {
  try {
    const userId = localStorage.getItem('userId')
    if (!userId) return

    await updateLearningProgress({
      userId: parseInt(userId),
      contentId: articleInfo.id,
      progressType: 'article',
      progressData: {
        read_percentage: percentage
      },
      completed: completed
    })
  } catch (error) {
    console.error('更新阅读进度失败:', error)
  }
}

onMounted(() => {
  fetchArticleDetail().then(() => {
    // 等待DOM更新后设置观察器
    setTimeout(() => {
      setupScrollObserver()
    }, 100)
  })
})

onUnmounted(() => {
  if (scrollObserver) {
    scrollObserver.disconnect()
  }
})
</script>

<style scoped>
.article-detail-container {
  padding: 30px;
  margin: 0 auto;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  min-height: calc(100vh - 60px);
}

.article-header {
  display: flex;
  align-items: center;
  margin-bottom: 40px;
  gap: 25px;
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  padding: 25px 30px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(16, 185, 129, 0.15);
  color: white;
}

:deep(.back-btn) {
  background: rgba(255, 255, 255, 0.2) !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  color: white !important;
  backdrop-filter: blur(10px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.back-btn:hover) {
  background: rgba(255, 255, 255, 0.3) !important;
  transform: translateY(-2px);
  box-shadow: 0 8px 15px -3px rgba(0, 0, 0, 0.1);
}

.article-header h1 {
  font-size: 36px;
  font-weight: 600;
  margin: 0;
  line-height: 1.3;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  flex: 1;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 25px;
  margin-bottom: 40px;
  padding-bottom: 25px;
  border-bottom: 2px solid #f3f4f6;
  background: white;
  padding: 25px 30px;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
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

.article-body {
  line-height: 1.8;
  color: #374151;
  font-size: 17px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  background: white;
  padding: 40px 50px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
}

.article-body :deep(h1) {
  font-size: 32px;
  font-weight: 600;
  margin: 40px 0 25px;
  color: #1f2937;
  border-left: 4px solid #10b981;
  padding-left: 20px;
  background: linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%);
  padding: 25px;
  border-radius: 8px;
}

.article-body :deep(h2) {
  font-size: 26px;
  font-weight: 600;
  margin: 35px 0 20px;
  color: #1f2937;
  border-bottom: 2px solid #e5e7eb;
  padding-bottom: 12px;
}

.article-body :deep(h3) {
  font-size: 22px;
  font-weight: 600;
  margin: 30px 0 15px;
  color: #1f2937;
}

.article-body :deep(p) {
  margin: 20px 0;
  text-align: justify;
}

.article-body :deep(ul), .article-body :deep(ol) {
  margin: 20px 0;
  padding-left: 2.5em;
}

.article-body :deep(li) {
  margin: 10px 0;
  position: relative;
}

.article-body :deep(ul li)::before {
  content: '•';
  color: #10b981;
  font-weight: bold;
  position: absolute;
  left: -1em;
}

.article-body :deep(ol) {
  counter-reset: item;
}

.article-body :deep(ol li)::before {
  content: counter(item) '.';
  counter-increment: item;
  color: #10b981;
  font-weight: bold;
  position: absolute;
  left: -1.5em;
}

.progress-info {
  position: sticky;
  bottom: 30px;
  background: white;
  padding: 20px;
  border-radius: 12px;
  margin-top: 40px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  border: 1px solid #f3f4f6;
  backdrop-filter: blur(10px);
}

:deep(.el-progress-bar) {
  border-radius: 6px;
}

:deep(.el-progress-bar__outer) {
  background-color: #f3f4f6;
  border-radius: 6px;
}

:deep(.el-progress-bar__inner) {
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  border-radius: 6px;
}

.progress-text {
  font-size: 15px;
  color: #6b7280;
  text-align: center;
  display: block;
  font-weight: 500;
  margin-top: 8px;
}

/* 动画效果 */
.article-header,
.article-meta,
.article-body {
  animation: fadeInUp 0.8s ease-out;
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
  .article-detail-container {
    padding: 20px 15px;
  }
  
  .article-header {
    flex-direction: column;
    gap: 15px;
    padding: 20px;
    margin-bottom: 30px;
  }
  
  .article-header h1 {
    font-size: 28px;
    text-align: center;
  }
  
  .article-meta {
    gap: 15px;
    padding: 20px;
    margin-bottom: 30px;
  }
  
  .article-body {
    font-size: 16px;
    padding: 30px 20px;
  }
  
  .article-body :deep(h1) {
    font-size: 26px;
    padding: 20px;
  }
  
  .article-body :deep(h2) {
    font-size: 22px;
  }
  
  .article-body :deep(h3) {
    font-size: 20px;
  }
  
  .progress-info {
    bottom: 20px;
    padding: 15px;
    margin-top: 30px;
  }
}

@media (max-width: 480px) {
  .article-header h1 {
    font-size: 24px;
  }
  
  .article-meta {
    flex-direction: column;
    gap: 12px;
  }
  
  .meta-item {
    justify-content: center;
  }
  
  .article-body {
    font-size: 15px;
    padding: 25px 15px;
  }
  
  .article-body :deep(h1) {
    font-size: 22px;
    padding: 15px;
  }
  
  .article-body :deep(h2) {
    font-size: 20px;
  }
  
  .article-body :deep(h3) {
    font-size: 18px;
  }
}
</style>