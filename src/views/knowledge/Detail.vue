<template>
  <div class="knowledge-detail">
    <!-- 页面头部 -->
    <div class="page-header">
      <el-page-header @back="goBack" content="知识详情" title="返回" class="custom-page-header" />
    </div>
    
    <div class="detail-content" v-if="article">
      <el-card class="article-card" shadow="hover">
        <template #header>
          <div class="article-header">
            <div class="article-title">
              <h1 class="title-text">{{ article.title }}</h1>
              <el-tag :type="getCategoryTagType(article.category_id)" class="category-tag">
                {{ article.category_name }}
              </el-tag>
            </div>
            <div class="article-meta">
              <span class="meta-item">
                <el-icon><User /></el-icon>
                作者：{{ article.author }}
              </span>
              <span class="meta-item">
                <el-icon><Calendar /></el-icon>
                发布时间：{{ formatDate(article.publish_date) }}
              </span>
              <span class="meta-item">
                <el-icon><View /></el-icon>
                阅读量：{{ article.view_count }}
              </span>
            </div>
          </div>
        </template>
        
        <div class="article-summary">
          <div class="summary-header">
            <el-icon><Document /></el-icon>
            <h3>摘要</h3>
          </div>
          <p class="summary-text">{{ article.summary }}</p>
        </div>
        
        <div class="article-content">
          <div class="content-header">
            <el-icon><Reading /></el-icon>
            <h3>详细内容</h3>
          </div>
          <div v-html="article.content" class="content-text"></div>
        </div>
      </el-card>
    </div>
    
    <div v-else-if="loading" class="loading-container">
      <el-skeleton :rows="10" animated />
    </div>
    
    <div v-else class="error-container">
      <el-empty description="文章不存在或已被删除" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Calendar, View, Document, Reading } from '@element-plus/icons-vue'
import KnowledgeAPI from '@/api/knowledge.js'

const route = useRoute()
const router = useRouter()
const article = ref(null)
const loading = ref(true)

const articleId = route.params.id

const getCategoryTagType = (categoryId) => {
  const types = ['', 'success', 'warning', 'danger', 'info']
  return types[categoryId] || 'info'
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN') + ' ' + date.toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

const goBack = () => {
  const { category, page } = route.query

  if (category || page) {
    router.push({
      path: '/knowledge',
      query: { category, page }
    })
  } else {
    router.push('/knowledge')
  }
}


const fetchArticleDetail = async () => {
  try {
    loading.value = true
    const response = await KnowledgeAPI.getArticleDetail(articleId)
    console.log("获取文件详情信息", response)
    if (response.data.success) {
      article.value = response.data.data
      // 增加阅读量
      await KnowledgeAPI.incrementViewCount(articleId)
    } else {
      ElMessage.error('获取文章详情失败')
    }
  } catch (error) {
    console.error('Error fetching article detail:', error)
    ElMessage.error('获取文章详情失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchArticleDetail()
})
</script>

<style scoped>
.knowledge-detail {
  margin: 0 auto;
  padding: 24px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  min-height: calc(100vh - 120px);
}

/* 页面头部 */
.page-header {
  margin-bottom: 24px;
}

.custom-page-header :deep(.el-page-header__content) {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
}

.custom-page-header :deep(.el-page-header__left) {
  color: #1E88E5;
  transition: color 0.3s ease;
}

.custom-page-header :deep(.el-page-header__left:hover) {
  color: #26A69A;
}

/* 详情内容 */
.detail-content {
  margin-top: 24px;
}

.article-card {
  margin-bottom: 24px;
  border-radius: 16px;
  border: 1px solid rgba(30, 136, 229, 0.1);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.article-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #1E88E5 0%, #26A69A 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.article-card:hover::before {
  opacity: 1;
}

.article-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 32px rgba(30, 136, 229, 0.15);
  border-color: rgba(30, 136, 229, 0.3);
}

/* 文章头部 */
.article-header {
  padding: 24px 24px 16px;
  border-bottom: 1px solid rgba(30, 136, 229, 0.1);
}

.article-title {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  justify-content: flex-start;
  flex-wrap: wrap;
}

.title-text {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.3;
  background: linear-gradient(135deg, #1E88E5 0%, #26A69A 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.category-tag {
  font-size: 14px;
  font-weight: 500;
  border-radius: 12px;
  padding: 4px 12px;
  border: 1px solid rgba(30, 136, 229, 0.2);
}

.article-meta {
  display: flex;
  gap: 24px;
  font-size: 14px;
  color: #64748b;
  justify-content: flex-start;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}

.meta-item .el-icon {
  font-size: 16px;
  color: #1E88E5;
}

/* 摘要部分 */
.article-summary {
  margin-bottom: 32px;
  padding: 24px;
  background: linear-gradient(135deg, rgba(30, 136, 229, 0.05) 0%, rgba(38, 166, 154, 0.05) 100%);
  border-radius: 12px;
  border-left: 4px solid #1E88E5;
}

.summary-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.summary-header .el-icon {
  color: #1E88E5;
  font-size: 20px;
}

.summary-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
}

.summary-text {
  font-size: 15px;
  color: #475569;
  line-height: 1.7;
  margin: 0;
}

/* 详细内容 */
.article-content {
  margin-top: 24px;
  padding: 0 24px 24px;
}

.content-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid rgba(30, 136, 229, 0.2);
}

.content-header .el-icon {
  color: #1E88E5;
  font-size: 20px;
}

.content-header h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1e293b;
}

.content-text {
  line-height: 1.8;
  font-size: 16px;
  color: #475569;
}

.content-text p {
  margin-bottom: 1.2em;
  text-align: justify;
}

.content-text h1, .content-text h2, .content-text h3, .content-text h4, .content-text h5, .content-text h6 {
  margin: 1.8em 0 0.8em 0;
  color: #1e293b;
  font-weight: 600;
}

.content-text h1 {
  font-size: 24px;
  border-bottom: 2px solid #1E88E5;
  padding-bottom: 8px;
}

.content-text h2 {
  font-size: 20px;
  border-left: 4px solid #26A69A;
  padding-left: 12px;
}

.content-text h3 {
  font-size: 18px;
  color: #1E88E5;
}

.content-text blockquote {
  border-left: 4px solid #1E88E5;
  background: rgba(30, 136, 229, 0.05);
  padding: 16px 20px;
  margin: 20px 0;
  border-radius: 0 8px 8px 0;
  font-style: italic;
}

.content-text ul, .content-text ol {
  padding-left: 24px;
  margin: 16px 0;
}

.content-text li {
  margin: 8px 0;
}

.content-text code {
  background: rgba(30, 136, 229, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  color: #1E88E5;
}

.content-text pre {
  background: #1e293b;
  color: #f8fafc;
  padding: 16px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 20px 0;
}

/* 加载和错误状态 */
.loading-container, .error-container {
  margin-top: 60px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .knowledge-detail {
    padding: 16px;
  }
  
  .title-text {
    font-size: 22px;
  }
  
  .article-title {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .article-meta {
    gap: 16px;
  }
  
  .meta-item {
    font-size: 13px;
  }
  
  .article-summary,
  .article-content {
    padding: 16px;
  }
}

/* 滚动条美化 */
.knowledge-detail::-webkit-scrollbar {
  width: 6px;
}

.knowledge-detail::-webkit-scrollbar-track {
  background: rgba(30, 136, 229, 0.05);
  border-radius: 3px;
}

.knowledge-detail::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #1E88E5 0%, #26A69A 100%);
  border-radius: 3px;
}

.knowledge-detail::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #1976D2 0%, #00897B 100%);
}
</style>