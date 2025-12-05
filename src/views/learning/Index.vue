<template>
  <div class="learning-container">
    <div class="page-header">
      <h1>在线学习</h1>
      <p>通过视频、文章和答题提升食品安全知识</p>
    </div>

    <!-- 学习类型导航 -->
    <div class="type-nav">
      <el-radio-group v-model="activeType" @change="changeType">
        <el-radio-button v-for="type in learningTypes" :key="type.id" :label="type.id">
          <el-icon>
            <VideoPlay v-if="type.id === 'video'" />
            <Reading v-if="type.id === 'article'" />
            <QuestionFilled v-if="type.id === 'quiz'" />
          </el-icon>
          {{ type.name }}
        </el-radio-button>
      </el-radio-group>
    </div>

    <!-- 搜索框 -->
    <div class="search-box">
      <el-input v-model="searchKeyword"
        :placeholder="`搜索${activeType === 'video' ? '视频' : activeType === 'article' ? '文章' : '答题'}`"
        prefix-icon="Search" clearable @keyup.enter="searchContents">
        <template #append>
          <el-button @click="searchContents">搜索</el-button>
        </template>
      </el-input>
    </div>

    <!-- 内容列表 -->
    <div class="content-list">
      <el-empty v-if="learningContents.length === 0"
        :description="`暂无${activeType === 'video' ? '视频' : activeType === 'article' ? '文章' : '答题'}内容`" />

      <el-row :gutter="20" v-else>
        <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="content in learningContents" :key="content.id"
          class="content-col">
          <el-card class="content-card" shadow="hover" @click="viewContent(content)">
            <div class="content-cover">
              <img :src="content.cover" :alt="content.title" @error="handleImageError">
              <div class="content-type-badge" :class="content.type">
                {{ content.type === 'video' ? '视频' : content.type === 'article' ? '文章' : '答题' }}
              </div>
              <div v-if="content.type === 'video'" class="content-duration">{{ content.duration }}</div>

              <div v-if="content.type === 'quiz'" class="content-difficulty">{{ content.difficulty }}</div>
            </div>
            <div class="content-info">
              <h3 class="content-title">{{ content.title }}</h3>
              <div class="content-meta">
                <template v-if="content.type === 'video' || content.type === 'article'">
                  <span>{{ content.author }}</span>
                  <span>{{ content.viewCount }} 次观看</span>
                </template>
                <template v-else>
                  <span>{{ content.questionCount }} 题</span>
                  <span>{{ content.completionCount }} 人完成</span>
                </template>
                <span>{{ content.publishDate }}</span>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 分页 -->
      <div class="pagination" v-if="learningContents.length > 0">
        <el-pagination background layout="prev, pager, next" :total="pagination.total" :page-size="pagination.pageSize"
          :current-page="pagination.currentPage" @current-change="handlePageChange" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getLearningContents } from '@/api/learning'
import { VideoPlay, Reading, QuestionFilled } from '@element-plus/icons-vue'

const router = useRouter()

// 学习类型
const learningTypes = ref([
  { id: 'video', name: '视频学习', icon: 'VideoPlay' },
  { id: 'article', name: '推文阅读', icon: 'Reading' },
  { id: 'quiz', name: '在线答题', icon: 'QuestionFilled' }
])

// 当前选中的学习类型
const activeType = ref('video')

// 搜索关键词
const searchKeyword = ref('')

// 学习内容列表
const learningContents = ref([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 8,
  total: 0
})

// 获取学习内容
const fetchLearningContents = async () => {
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      type: activeType.value,
      keyword: searchKeyword.value || undefined
    }

    const response = await getLearningContents(params)
    
    if (response.data.success) {
      // 转换API返回的数据格式
      learningContents.value = response.data.data.map(item => {
        // 处理封面图，如果为空或无效则使用SVG占位图
        let coverUrl = item.cover
        if (!coverUrl || coverUrl.trim() === '' || coverUrl.includes('via.placeholder.com')) {
          // 使用SVG占位图避免外部网络请求
          if (item.type === 'video') {
            coverUrl = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjZjVmNWY1Ii8+CjxwYXRoIGQ9Ik0xMjUgODVIMTc1VjExNUgxMjVWODVaIiBmaWxsPSIjOTk5Ii8+CjxwYXRoIGQ9Ik0xMDAgNjBIMjAwVjE0MEgxMDBWNjBaIiBzdHJva2U9IiM5OTkiIHN0cm9rZS13aWR0aD0iMiIvPgo8dGV4dCB4PSIxNTAiIHk9IjE2MCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iIzY2NiIgZm9udC1zaXplPSIxNCIgZm9udC1mYW1pbHk9IkFyaWFsIj7mioDluIblkI08L3RleHQ+Cjwvc3ZnPg=='
          } else if (item.type === 'article') {
            coverUrl = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjZjVmNWY1Ii8+CjxwYXRoIGQ9Ik0xMDAgNzVIMjAwVjEyNUgxMDBWNzVaIiBzdHJva2U9IiM5OTkiIHN0cm9rZS13aWR0aD0iMiIvPgo8bGluZSB4MT0iMTIwIiB5MT0iOTAiIHgyPSIxODAiIHkyPSI5MCIgc3Ryb2tlPSIjOTk5IiBzdHJva2Utd2lkdGg9IjIiLz4KPGxpbmUgeDE9IjEyMCIgeTE9IjEwMCIgeDI9IjE4MCIgeTI9IjEwMCIgc3Ryb2tlPSIjOTk5IiBzdHJva2Utd2lkdGg9IjIiLz4KPGxpbmUgeDE9IjEyMCIgeTE9IjExMCIgeDI9IjE2MCIgeTI9IjExMCIgc3Ryb2tlPSIjOTk5IiBzdHJva2Utd2lkdGg9IjIiLz4KPHRleHQgeD0iMTUwIiB5PSIxNjAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM2NjYiIGZvbnQtc2l6ZT0iMTQiIGZvbnQtZmFtaWx5PSJBcmlhbCI+5paH5pys6K+E6K66PC90ZXh0Pgo8L3N2Zz4='
          } else if (item.type === 'quiz') {
            coverUrl = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjZjVmNWY1Ii8+CjxjaXJjbGUgY3g9IjE1MCIgY3k9IjEwMCIgcj0iMzAiIHN0cm9rZT0iIzk5OSIgc3Ryb2tlLXdpZHRoPSIyIi8+Cjx0ZXh0IHg9IjE1MCIgeT0iMTA1IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjI0IiBmb250LWZhbWlseT0iQXJpYWwiPj88L3RleHQ+Cjx0ZXh0IHg9IjE1MCIgeT0iMTYwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjNjY2IiBmb250LXNpemU9IjE0IiBmb250LWZhbWlseT0iQXJpYWwiPuivhOiuuuaTjeS9nDwvdGV4dD4KPC9zdmc+'
          }
        }
        
        const baseContent = {
          id: item.id,
          title: item.title,
          type: item.type,
          cover: coverUrl,
          author: item.author,
          viewCount: item.view_count,
          publishDate: item.publish_date
        }

        // 根据类型添加特定字段（直接从主表获取）
        if (item.type === 'video') {
          return {
            ...baseContent,
            duration: item.duration ? `${item.duration}分钟` : '0分钟'
          }
        } else if (item.type === 'article') {
          return {
            ...baseContent
            // 文章没有阅读时长字段，移除readTime
          }
        } else if (item.type === 'quiz') {
          return {
            ...baseContent,
            questionCount: item.questionCount || 10,
            difficulty: '初级',
            completionCount: 0 // 需要从用户学习进度获取
          }
        }

        return baseContent
      })

      // 更新分页信息
      pagination.total = response.data.pagination.total
    }
  } catch (error) {
    console.error('获取学习内容失败:', error)
    learningContents.value = []
  }
}

// 切换学习类型
const changeType = (type) => {
  activeType.value = type
  pagination.currentPage = 1
  fetchLearningContents()
}

// 搜索内容
const searchContents = () => {
  pagination.currentPage = 1
  fetchLearningContents()
}

// 图片加载失败处理
const handleImageError = (event) => {
  const img = event.target
  // 设置SVG占位图
  if (img.src.includes('video') || img.alt.includes('视频')) {
    img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjZjVmNWY1Ii8+CjxwYXRoIGQ9Ik0xMjUgODVIMTc1VjExNUgxMjVWODVaIiBmaWxsPSIjOTk5Ii8+CjxwYXRoIGQ9Ik0xMDAgNjBIMjAwVjE0MEgxMDBWNjBaIiBzdHJva2U9IiM5OTkiIHN0cm9rZS13aWR0aD0iMiIvPgo8dGV4dCB4PSIxNTAiIHk9IjE2MCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iIzY2NiIgZm9udC1zaXplPSIxNCIgZm9udC1mYW1pbHk9IkFyaWFsIj7mioDluIblkI08L3RleHQ+Cjwvc3ZnPg=='
  } else if (img.src.includes('article') || img.alt.includes('文章')) {
    img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjZjVmNWY1Ii8+CjxwYXRoIGQ9Ik0xMDAgNzVIMjAwVjEyNUgxMDBWNzVaIiBzdHJva2U9IiM5OTkiIHN0cm9rZS13aWR0aD0iMiIvPgo8bGluZSB4MT0iMTIwIiB5MT0iOTAiIHgyPSIxODAiIHkyPSI5MCIgc3Ryb2tlPSIjOTk5IiBzdHJva2Utd2lkdGg9IjIiLz4KPGxpbmUgeDE9IjEyMCIgeTE9IjEwMCIgeDI9IjE4MCIgeTI9IjEwMCIgc3Ryb2tlPSIjOTk5IiBzdHJva2Utd2lkdGg9IjIiLz4KPGxpbmUgeDE9IjEyMCIgeTE9IjExMCIgeDI9IjE2MCIgeTI9IjExMCIgc3Ryb2tlPSIjOTk5IiBzdHJva2Utd2lkdGg9IjIiLz4KPHRleHQgeD0iMTUwIiB5PSIxNjAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM2NjYiIGZvbnQtc2l6ZT0iMTQiIGZvbnQtZmFtaWxseT0iQXJpYWwiPuaWh+acrOivhOiuujwvdGV4dD4KPC9zdmc+'
  } else if (img.src.includes('quiz') || img.alt.includes('答题')) {
    img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjZjVmNWY1Ii8+CjxjaXJjbGUgY3g9IjE1MCIgY3k9IjEwMCIgcj0iMzAiIHN0cm9rZT0iIzk5OSIgc3Ryb2tlLXdpZHRoPSIyIi8+Cjx0ZXh0IHg9IjE1MCIgeT0iMTA1IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjI0IiBmb250LWZhbWlseT0iQXJpYWwiPj88L3RleHQ+Cjx0ZXh0IHg9IjE1MCIgeT0iMTYwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjNjY2IiBmb250LXNpemU9IjE0IiBmb250LWZhbWlseT0iQXJpYWwiPuivhOiuuuaTjeS9nDwvdGV4dD4KPC9zdmc+'
  } else {
    img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjZjVmNWY1Ii8+Cjx0ZXh0IHg9IjE1MCIgeT0iMTAwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE0IiBmb250LWZhbWlseT0iQXJpYWwiPuWbvueJh+WIl+ihqDwvdGV4dD4KPC9zdmc+'
  }
}

// 查看内容详情
const viewContent = (content) => {
  if (content.type === 'video') {
    router.push(`/learning/video/${content.id}`)
  } else if (content.type === 'article') {
    router.push(`/learning/article/${content.id}`)
  } else if (content.type === 'quiz') {
    router.push(`/learning/quiz/${content.id}`)
  }
}

// 页面加载时获取学习内容
onMounted(() => {
  fetchLearningContents()
})

// 处理分页变化
const handlePageChange = (page) => {
  pagination.currentPage = page
  fetchLearningContents()
}
</script>

<style scoped>
.learning-container {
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
  justify-content: center;
  background: white;
  padding: 20px 25px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

:deep(.el-radio-group) {
  display: flex;
  gap: 12px;
}

:deep(.el-radio-button) {
  --el-radio-button-checked-bg-color: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  --el-radio-button-checked-text-color: rgb(16, 243, 0);
  --el-radio-button-checked-border-color: rgb(16, 243, 0);
}

:deep(.el-radio-button__inner) {
  border-radius: 8px !important;
  border: 1px solid #e4e7ed;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 12px 20px;
  font-weight: 500;
  display: flex;
  align-items: center;
}

:deep(.el-radio-button__inner:hover) {
  border-color: #10b981;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);
}

:deep(.el-icon) {
  margin-right: 8px;
  font-size: 18px;
}

.search-box {
  margin-bottom: 40px;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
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

.content-list {
  margin-top: 30px;
}

.content-col {
  margin-bottom: 25px;
}

.content-card {
  height: 100%;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  border: none;
  border-radius: 12px;
  overflow: hidden;
}

.content-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 40px rgba(16, 185, 129, 0.2);
}

:deep(.el-card__body) {
  padding: 0;
}

.content-cover {
  position: relative;
  height: 180px;
  overflow: hidden;
  background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
}

.content-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.content-card:hover .content-cover img {
  transform: scale(1.05);
}

.content-type-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.content-type-badge.video {
  background: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%);
}

.content-type-badge.article {
  background: linear-gradient(135deg, #10b981 0%, #34d399 100%);
}

.content-type-badge.quiz {
  background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
}

.content-duration,
.content-read-time,
.content-difficulty {
  position: absolute;
  bottom: 12px;
  right: 12px;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  backdrop-filter: blur(10px);
}

.content-info {
  padding: 20px;
}

.content-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 12px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  height: 50px;
}

.content-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 13px;
  color: #6b7280;
  font-weight: 500;
}

.content-meta span {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: #f9fafb;
  border-radius: 6px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.content-meta span:hover {
  background: linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%);
  color: #10b981;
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

/* 动画效果 */
.content-card {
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
  .learning-container {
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
    padding: 15px;
  }
  
  :deep(.el-radio-group) {
    flex-direction: column;
    width: 100%;
    gap: 8px;
  }
  
  :deep(.el-radio-button) {
    width: 100%;
  }
  
  .content-cover {
    height: 160px;
  }
  
  .content-title {
    font-size: 16px;
    height: auto;
    -webkit-line-clamp: 3;
  }
  
  .content-meta {
    flex-direction: column;
    gap: 8px;
  }
}

@media (max-width: 480px) {
  .page-header h1 {
    font-size: 24px;
  }
  
  .page-header p {
    font-size: 14px;
  }
  
  .content-cover {
    height: 140px;
  }
  
  .content-info {
    padding: 15px;
  }
}
</style>