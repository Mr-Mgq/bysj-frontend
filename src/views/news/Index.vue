<template>
  <div class="news-container">
    <div class="page-header">
      <h1>新闻与辟谣</h1>
      <p>获取最新食品安全资讯，识别食品安全谣言</p>
    </div>

    <el-row :gutter="20">
      <!-- 左侧新闻列表 -->
      <el-col :span="18">
        <!-- 新闻类型导航 + 搜索 -->
        <div class="type-nav">
          <el-radio-group v-model="activeType" @change="changeType">
            <el-radio-button v-for="type in newsTypes" :key="type.id" :label="type.id">
              {{ type.name }}
            </el-radio-button>
          </el-radio-group>

          <div class="search-box">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索新闻"
              :prefix-icon="Search"
              clearable
              @keyup.enter="searchNews"
            >
              <template #append>
                <el-button @click="searchNews">搜索</el-button>
              </template>
            </el-input>
          </div>
        </div>

        <!-- 新闻列表 -->
        <div class="news-list">
          <el-empty v-if="newsList.length === 0" description="暂无相关新闻" />

          <el-card
            v-for="news in newsList"
            :key="news.id"
            class="news-card"
            @click="viewNews(news.id)"
          >
            <div class="news-header">
              <el-tag v-if="news.type === 'official'" type="primary" size="small">官方新闻</el-tag>
              <el-tag v-else type="warning" size="small">谣言辟谣</el-tag>
              <h2 class="news-title">{{ news.title }}</h2>
            </div>
            <div class="news-summary">{{ news.summary }}</div>
            <div class="news-footer">
              <div class="news-meta">
                <span>来源：{{ news.source }}</span>
                <span>发布日期：{{ news.publish_date }}</span>
                <span>阅读量：{{ news.view_count }}</span>
              </div>
              <el-button text type="primary">阅读全文</el-button>
            </div>
          </el-card>

          <!-- 分页 -->
          <div class="pagination" v-if="newsList.length > 0">
            <el-pagination
              background
              layout="total, sizes, prev, pager, next, jumper"
              :total="pagination.total"
              :page-size="pagination.pageSize"
              :current-page="pagination.currentPage"
              :page-sizes="[10, 20, 50]"
              @current-change="handlePageChange"
              @size-change="handleSizeChange"
            />
          </div>
        </div>
      </el-col>

      <!-- 右侧热门新闻 -->
      <el-col :span="6">
        <div class="hot-news">
          <h3 class="sidebar-title">热门资讯</h3>
          <el-card shadow="never" class="hot-news-card">
            <ul class="hot-news-list">
              <li v-for="news in hotNews" :key="news.id" @click="viewNews(news.id)">
                <div class="hot-news-item">
                  <el-tag v-if="news.type === 'official'" type="primary" size="small">官方</el-tag>
                  <el-tag v-else type="warning" size="small">辟谣</el-tag>
                  <div class="hot-news-title">{{ news.title }}</div>
                  <div class="hot-news-date">{{ news.publish_date }}</div>
                </div>
              </li>
            </ul>
          </el-card>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search } from '@element-plus/icons-vue'
import NewsAPI from '@/api/news'

const router = useRouter()

// 新闻类型
const newsTypes = ref([
  { id: 'all', name: '全部' },
  { id: 'official', name: '官方新闻' },
  { id: 'rumor', name: '谣言辟谣' }
])
const activeType = ref('all')
const searchKeyword = ref('')

// 新闻列表和热门新闻
const newsList = ref([])
const hotNews = ref([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 3,
  total: 0
})

// 获取新闻列表
const fetchNewsList = async () => {
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize
    }
    if (activeType.value !== 'all') params.type = activeType.value
    if (searchKeyword.value) params.keyword = searchKeyword.value

    const response = await NewsAPI.getNewsList(params)
    if (response.data.success) {
      newsList.value = response.data.data
      pagination.total = response.data.pagination.total
    } else {
      newsList.value = []
      pagination.total = 0
    }
  } catch (error) {
    console.error('获取新闻列表失败:', error)
    newsList.value = []
    pagination.total = 0
  }
}

// 获取热门新闻
const fetchHotNews = async () => {
  try {
    const response = await NewsAPI.getPopularNews(5)
    hotNews.value = response.data.success ? response.data.data : []
  } catch (error) {
    console.error('获取热门新闻失败:', error)
    hotNews.value = []
  }
}

// 新闻类型切换
const changeType = (type) => {
  activeType.value = type
  pagination.currentPage = 1
  fetchNewsList()
}

// 搜索新闻
const searchNews = () => {
  pagination.currentPage = 1
  fetchNewsList()
}

// 查看新闻详情
const viewNews = (newsId) => {
  router.push(`/news/detail/${newsId}`)
}

// 分页处理
const handlePageChange = (page) => {
  pagination.currentPage = page
  fetchNewsList()
}
const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  fetchNewsList()
}

// 页面加载时获取数据
onMounted(async () => {
  await Promise.all([fetchNewsList(), fetchHotNews()])
})
</script>

<style scoped>
.news-container {
  padding: 30px;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  min-height: calc(100vh - 60px);
}

.page-header {
  margin-bottom: 40px;
  text-align: center;
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  padding: 40px 30px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(16, 185, 129, 0.15);
  color: white;
}

.page-header h1 {
  font-size: 36px;
  font-weight: 600;
  margin: 0 0 12px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.page-header p {
  font-size: 18px;
  margin: 0;
  opacity: 0.95;
  font-weight: 300;
}

.type-nav {
  margin-bottom: 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  padding: 20px 25px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.search-box {
  width: 320px;
}

:deep(.el-radio-group) {
  display: flex;
  gap: 8px;
}

:deep(.el-radio-button) {
  --el-radio-button-checked-bg-color: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  --el-radio-button-checked-text-color: rgb(106, 226, 124);
  --el-radio-button-checked-border-color: rgb(0, 255, 94);
}

:deep(.el-radio-button__inner) {
  border-radius: 8px !important;
  border: 1px solid #e4e7ed;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.el-radio-button__inner:hover) {
  border-color: #10b981;
  transform: translateY(-1px);
}

:deep(.el-input__wrapper) {
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.el-input__wrapper:hover) {
  border-color: #10b981;
  box-shadow: 0 0 0 1px #10b981;
}

:deep(.el-input__wrapper.is-focus) {
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
}

.news-list {
  margin-top: 30px;
}

.news-card {
  margin-bottom: 24px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  border: none;
  border-radius: 12px;
  overflow: hidden;
}

.news-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 40px rgba(16, 185, 129, 0.2);
}

:deep(.el-card__body) {
  padding: 25px;
}

.news-header {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.news-title {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  line-height: 1.4;
  flex: 1;
}

.news-summary {
  font-size: 15px;
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 20px;
}

.news-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.news-meta {
  display: flex;
  gap: 20px;
  font-size: 13px;
  color: #9ca3af;
}

.news-meta span {
  display: flex;
  align-items: center;
  gap: 6px;
}

:deep(.el-button--text) {
  color: #3b82f6;
  font-weight: 500;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.el-button--text:hover) {
  color: #10b981;
  transform: translateX(4px);
}

.pagination {
  margin-top: 40px;
  display: flex;
  justify-content: center;
}

:deep(.el-pagination) {
  --el-pagination-bg-color: white;
  --el-pagination-button-bg-color: white;
  --el-pagination-button-disabled-bg-color: #f9fafb;
  --el-pagination-hover-color: #10b981;
}

:deep(.el-pagination.is-background .el-pager li:not(.is-disabled).is-active) {
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
}

.sidebar-title {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #e5e7eb;
  text-align: center;
}

.hot-news-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

:deep(.el-card__body) {
  padding: 20px;
}

.hot-news-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.hot-news-item {
  padding: 16px 20px;
  border-bottom: 1px solid #f3f4f6;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.hot-news-item:hover {
  background: linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%);
  transform: translateX(4px);
}

.hot-news-item:last-child {
  border-bottom: none;
}

.hot-news-title {
  font-size: 14px;
  color: #374151;
  margin: 8px 0 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 500;
  line-height: 1.4;
}

.hot-news-date {
  font-size: 12px;
  color: #6b7280;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .news-container {
    padding: 20px 15px;
  }
  
  .page-header {
    padding: 30px 20px;
    margin-bottom: 30px;
  }
  
  .page-header h1 {
    font-size: 28px;
  }
  
  .page-header p {
    font-size: 16px;
  }
  
  .type-nav {
    flex-direction: column;
    gap: 15px;
    padding: 15px;
  }
  
  .search-box {
    width: 100%;
  }
  
  :deep(.el-radio-group) {
    width: 100%;
    justify-content: center;
  }
  
  .news-footer {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }
  
  .news-meta {
    flex-direction: column;
    gap: 8px;
  }
}

/* 动画效果 */
.news-card {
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
</style>
