<template>
  <div class="my-articles-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1 class="page-title">我的文章</h1>
      <p class="page-subtitle">查看您提交的知识文章审核状态</p>
      <div class="header-actions">
        <el-button 
          type="primary" 
          @click="$router.push('/knowledge/submit')"
          class="new-article-btn"
        >
          <el-icon><Plus /></el-icon>
          发布新文章
        </el-button>
      </div>
    </div>

    <!-- 筛选标签 -->
    <div class="filter-tabs">
      <el-tabs v-model="activeStatus" @tab-change="handleStatusChange" class="custom-tabs">
        <el-tab-pane 
          v-for="status in statusOptions" 
          :key="status.value" 
          :label="status.label" 
          :name="status.value"
        >
          <div class="status-description">
            <el-icon :size="20" :color="status.color">
              <component :is="status.icon" />
            </el-icon>
            <span>{{ status.description }}</span>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 文章列表 -->
    <div class="articles-list">
      <el-empty v-if="articles.length === 0 && !loading" description="暂无相关文章" />
      
      <div v-loading="loading" class="loading-container">
        <el-card 
          v-for="article in articles" 
          :key="article.id" 
          class="article-card" 
          shadow="hover"
        >
          <div class="article-header">
            <div class="article-title-section">
              <h2 class="article-title">{{ article.title }}</h2>
              <div class="article-status">
                <el-tag 
                  :type="getStatusType(article.status)" 
                  effect="light"
                  :icon="getStatusIcon(article.status)"
                >
                  {{ article.status_text || '待审核' }}
                </el-tag>
              </div>
            </div>
            
            <div class="article-meta">
              <span class="meta-item">
                <el-icon><Folder /></el-icon>
                分类：{{ article.category_name || '未分类' }}
              </span>
              <span class="meta-item">
                <el-icon><User /></el-icon>
                作者：{{ article.author }}
              </span>
              <span class="meta-item">
                <el-icon><Calendar /></el-icon>
                提交时间：{{ formatDate(article.created_at) }}
              </span>
              <span v-if="article.publish_date" class="meta-item">
                <el-icon><Clock /></el-icon>
                发布时间：{{ formatDate(article.publish_date) }}
              </span>
            </div>
          </div>

          <div class="article-summary">
            {{ article.summary }}
          </div>

          <div class="article-footer">
            <div class="article-stats">
              <span v-if="article.view_count" class="stat-item">
                <el-icon><View /></el-icon>
                阅读量：{{ article.view_count }}
              </span>
            </div>
            
            <div class="article-actions">
              <el-button 
                v-if="article.status === 1" 
                type="primary" 
                @click="viewArticle(article.id)"
                size="small"
              >
                查看文章
              </el-button>
              
              <el-button 
                @click="editArticle(article)"
                size="small"
                :disabled="article.status === 1"
              >
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              
              <el-button 
                type="danger" 
                @click="deleteArticle(article)"
                size="small"
                :disabled="article.status === 1"
              >
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 分页 -->
      <div class="pagination" v-if="articles.length > 0">
        <el-pagination 
          background 
          layout="prev, pager, next" 
          :total="pagination.total" 
          :page-size="pagination.pageSize"
          :current-page="pagination.currentPage" 
          @current-change="handlePageChange" 
          class="custom-pagination"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Plus, 
  Clock, 
  Calendar, 
  User, 
  View, 
  Edit, 
  Delete, 
  Folder,
  Document,
  Warning,
  CircleCheck
} from '@element-plus/icons-vue'
import KnowledgeAPI from '@/api/knowledge'

const router = useRouter()

// 当前选中的状态
const activeStatus = ref('all')

// 文章列表
const articles = ref([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 加载状态
const loading = ref(false)

// 状态选项
const statusOptions = [
  {
    value: 'all',
    label: '全部',
    description: '查看所有提交的文章',
    icon: Document,
    color: '#64748b'
  },
  {
    value: '0',
    label: '待审核',
    description: '管理员正在审核您的文章',
    icon: Clock,
    color: '#f59e0b'
  },
  {
    value: '1',
    label: '已发布',
    description: '文章已通过审核并在知识库展示',
    icon: CircleCheck,
    color: '#10b981'
  },
  {
    value: '2',
    label: '已拒绝',
    description: '文章未通过审核，请检查后重新提交',
    icon: Warning,
    color: '#ef4444'
  }
]

// 时间格式化函数
const formatDate = (dateString) => {
  if (!dateString) return '未知'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 获取状态标签类型
const getStatusType = (status) => {
  const statusMap = {
    0: 'warning', // 待审核
    1: 'success', // 已发布
    2: 'danger'   // 已拒绝
  }
  return statusMap[status] || 'info'
}

// 获取状态图标
const getStatusIcon = (status) => {
  const iconMap = {
    0: Clock,      // 待审核
    1: CircleCheck, // 已发布
    2: Warning     // 已拒绝
  }
  return iconMap[status] || Document
}

// 获取文章列表
const fetchArticles = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize
    }

    const response = await KnowledgeAPI.getMyArticles(params)
    articles.value = response.data.data
    pagination.total = response.data.pagination.total
    pagination.currentPage = response.data.pagination.currentPage
    pagination.pageSize = response.data.pagination.pageSize

    // 如果不是查看全部，则过滤状态
    if (activeStatus.value !== 'all') {
      articles.value = articles.value.filter(article => 
        article.status.toString() === activeStatus.value
      )
    }
  } catch (error) {
    console.error('获取文章列表失败:', error)
    ElMessage.error('获取文章列表失败')
  } finally {
    loading.value = false
  }
}

// 切换状态筛选
const handleStatusChange = (status) => {
  activeStatus.value = status
  pagination.currentPage = 1
  fetchArticles()
}

// 分页变化
const handlePageChange = (page) => {
  pagination.currentPage = page
  fetchArticles()
}

// 查看文章
const viewArticle = (articleId) => {
  router.push(`/knowledge/detail/${articleId}`)
}

// 编辑文章
const editArticle = (article) => {
  // 这里可以跳转到编辑页面，或使用对话框编辑
  ElMessage.info('编辑功能开发中...')
}

// 删除文章
const deleteArticle = async (article) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除文章"${article.title}"吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 调用删除API（需要后端支持）
    await KnowledgeAPI.deleteArticle(article.id)
    ElMessage.success('文章删除成功')
    
    // 重新获取列表
    fetchArticles()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除文章失败:', error)
      ElMessage.error('删除文章失败')
    }
  }
}

// 页面加载时获取文章列表
onMounted(() => {
  fetchArticles()
})
</script>

<style scoped>
.my-articles-container {
  padding: 24px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  min-height: calc(100vh - 120px);
}

/* 页面头部 */
.page-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 32px;
  position: relative;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 12px;
  background: linear-gradient(135deg, #1E88E5 0%, #26A69A 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-subtitle {
  font-size: 16px;
  color: #64748b;
  margin: 0 0 16px;
  font-weight: 500;
}

.header-actions {
  margin-bottom: 8px;
}

.new-article-btn {
  background: linear-gradient(135deg, #1E88E5 0%, #26A69A 100%);
  border: none;
  color: white;
  font-weight: 500;
  border-radius: 20px;
  padding: 10px 24px;
  transition: all 0.3s ease;
}

.new-article-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(30, 136, 229, 0.3);
}

/* 筛选标签 */
.filter-tabs {
  margin-bottom: 24px;
}

.custom-tabs {
  background: #ffffff;
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 4px 20px rgba(30, 136, 229, 0.08);
}

.custom-tabs :deep(.el-tabs__header) {
  margin: 0;
}

.custom-tabs :deep(.el-tabs__nav-wrap::after) {
  background-color: rgba(30, 136, 229, 0.1);
}

.custom-tabs :deep(.el-tabs__active-bar) {
  background: linear-gradient(90deg, #1E88E5 0%, #26A69A 100%);
  height: 3px;
  border-radius: 2px;
}

.custom-tabs :deep(.el-tabs__item) {
  font-size: 14px;
  font-weight: 500;
  color: #64748b;
  padding: 0 20px;
  height: 40px;
  line-height: 40px;
  transition: all 0.3s ease;
}

.custom-tabs :deep(.el-tabs__item:hover) {
  color: #1E88E5;
}

.custom-tabs :deep(.el-tabs__item.is-active) {
  color: #1E88E5;
  font-weight: 600;
}

.status-description {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #64748b;
  padding: 16px 0;
  font-size: 14px;
}

/* 文章列表 */
.articles-list {
  margin-top: 24px;
}

.loading-container {
  min-height: 300px;
}

.article-card {
  margin-bottom: 20px;
  border-radius: 16px;
  border: 1px solid rgba(30, 136, 229, 0.1);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.article-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 32px rgba(30, 136, 229, 0.15);
  border-color: rgba(30, 136, 229, 0.3);
}

.article-header {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(30, 136, 229, 0.1);
}

.article-title-section {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.article-title {
  font-size: 20px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
  line-height: 1.4;
  flex: 1;
  margin-right: 16px;
}

.article-status {
  flex-shrink: 0;
}

.article-meta {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #64748b;
  font-weight: 500;
}

.meta-item .el-icon {
  font-size: 14px;
  color: #1E88E5;
}

.article-summary {
  font-size: 14px;
  color: #475569;
  line-height: 1.7;
  margin-bottom: 20px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.article-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.article-stats {
  display: flex;
  gap: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #64748b;
}

.stat-item .el-icon {
  font-size: 14px;
  color: #1E88E5;
}

.article-actions {
  display: flex;
  gap: 8px;
}

/* 分页 */
.pagination {
  margin-top: 32px;
  display: flex;
  justify-content: center;
}

.custom-pagination :deep(.el-pagination.is-background .btn-prev),
.custom-pagination :deep(.el-pagination.is-background .btn-next),
.custom-pagination :deep(.el-pagination.is-background .el-pager li) {
  background: #ffffff;
  border: 1px solid rgba(30, 136, 229, 0.2);
  border-radius: 8px;
  color: #64748b;
  font-weight: 500;
  transition: all 0.3s ease;
}

.custom-pagination :deep(.el-pagination.is-background .btn-prev:hover),
.custom-pagination :deep(.el-pagination.is-background .btn-next:hover),
.custom-pagination :deep(.el-pagination.is-background .el-pager li:hover) {
  color: #1E88E5;
  border-color: rgba(30, 136, 229, 0.4);
  transform: translateY(-1px);
}

.custom-pagination :deep(.el-pagination.is-background .el-pager li.is-active) {
  background: linear-gradient(135deg, #1E88E5 0%, #26A69A 100%);
  color: white;
  border-color: transparent;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .my-articles-container {
    padding: 16px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .article-title-section {
    flex-direction: column;
    gap: 12px;
  }
  
  .article-title {
    margin-right: 0;
  }
  
  .article-meta {
    gap: 12px;
  }
  
  .article-footer {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .article-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>