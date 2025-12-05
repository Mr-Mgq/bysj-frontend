<template>
  <div class="content-management-container">
    <!-- 页面标题 -->
    <PageHeader 
      title="内容审核" 
      :icon="Document"
      description="管理系统中的内容审核和发布"
    />

    <!-- 搜索和操作区域 -->
    <SearchForm 
      title="待审核内容"
      :total="pagination.total"
      :model="searchForm"
      @search="searchContents"
      @reset="resetSearch"
    >
      <el-form-item label="标题">
        <el-input v-model="searchForm.title" placeholder="请输入标题" />
      </el-form-item>
      <el-form-item label="类型">
        <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
          <el-option
            v-for="item in contentTypes"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
          <el-option
            v-for="item in reviewStatuses"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="作者">
        <el-input v-model="searchForm.author" placeholder="请输入作者" />
      </el-form-item>
    </SearchForm>

    <!-- 数据表格 -->
    <DataTable
      :data="contentList"
      :loading="loading"
      :total="pagination.total"
      :current-page="pagination.currentPage"
      :page-size="pagination.pageSize"
      :show-selection="false"
      @current-change="handlePageChange"
    >
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="title" label="标题" min-width="200" />
      <el-table-column prop="type" label="类型" width="100">
        <template #default="{ row }">
          <el-tag :type="getTypeTagType(row.type)">
            {{ getTypeText(row.type) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="author" label="作者" width="120" />
      <el-table-column prop="createTime" label="创建时间" width="150" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="reason" label="原因" min-width="150" />
      <el-table-column label="操作" width="220">
        <template #default="{ row }">
          <el-button
            size="small"
            type="success"
            @click="reviewContent(row.id, 'approve')"
            :disabled="row.status === 'approved'"
          >
            通过
          </el-button>
          <el-button
            size="small"
            type="danger"
            @click="reviewContent(row.id, 'reject')"
            :disabled="row.status === 'rejected'"
          >
            拒绝
          </el-button>
          <el-button
            size="small"
            @click="viewContentDetail(row)"
          >
            查看
          </el-button>
        </template>
      </el-table-column>
    </DataTable>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Document } from '@element-plus/icons-vue'

// 公共组件
import PageHeader from '@/components/common/PageHeader.vue'
import SearchForm from '@/components/common/SearchForm.vue'
import DataTable from '@/components/common/DataTable.vue'

// 内容类型
const contentTypes = [
  { value: 'video', label: '视频' },
  { value: 'article', label: '文章' },
  { value: 'post', label: '帖子' },
  { value: 'comment', label: '评论' }
]

// 审核状态
const reviewStatuses = [
  { value: 'pending', label: '待审核' },
  { value: 'approved', label: '已通过' },
  { value: 'rejected', label: '已拒绝' }
]

// 搜索表单
const searchForm = reactive({
  title: '',
  type: '',
  status: 'pending',
  author: ''
})

// 内容列表
const contentList = ref([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 加载状态
const loading = ref(false)

// 模拟获取内容列表
const fetchContentList = () => {
  loading.value = true
  const mockContents = []

  for (let i = 1; i <= 50; i++) {
    const type = contentTypes[i % contentTypes.length].value
    const status = reviewStatuses[i % reviewStatuses.length].value

    mockContents.push({
      id: i,
      title: `${type === 'video' ? '视频' : type === 'article' ? '文章' : type === 'post' ? '帖子' : '评论'}标题${i}`,
      type,
      author: `user${i}`,
      createTime: `2025-09-${25 - (i % 25)}`,
      status,
      reason: status === 'rejected' ? '包含不实信息' : ''
    })
  }

  // 筛选逻辑
  let filtered = mockContents
  if (searchForm.title) filtered = filtered.filter(c => c.title.includes(searchForm.title))
  if (searchForm.type) filtered = filtered.filter(c => c.type === searchForm.type)
  if (searchForm.status) filtered = filtered.filter(c => c.status === searchForm.status)
  if (searchForm.author) filtered = filtered.filter(c => c.author.includes(searchForm.author))

  contentList.value = filtered
  pagination.total = filtered.length
  loading.value = false
}

// 搜索
const searchContents = () => {
  pagination.currentPage = 1
  fetchContentList()
}

// 重置
const resetSearch = () => {
  searchForm.title = ''
  searchForm.type = ''
  searchForm.status = 'pending'
  searchForm.author = ''
  searchContents()
}

// 分页
const handlePageChange = (page) => {
  pagination.currentPage = page
  fetchContentList()
}

// 审核内容
const reviewContent = (contentId, action) => {
  ElMessageBox.prompt(
    action === 'approve' ? '请输入通过理由（可选）' : '请输入拒绝理由',
    action === 'approve' ? '通过审核' : '拒绝审核',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPlaceholder: action === 'approve' ? '可选' : '必填',
      inputValidator: (value) => {
        if (action === 'reject' && !value) return '拒绝理由不能为空'
        return true
      }
    }
  ).then(({ value }) => {
    const content = contentList.value.find(item => item.id === contentId)
    if (content) {
      content.status = action === 'approve' ? 'approved' : 'rejected'
      content.reason = value || ''
    }
    ElMessage.success('操作成功')
  }).catch(() => {})
}

// 查看详情
const viewContentDetail = (content) => {
  let path = ''
  switch (content.type) {
    case 'video': path = `/learning/video/${content.id}`; break
    case 'article': path = `/learning/article/${content.id}`; break
    case 'post': path = `/forum/post/${content.id}`; break
  }
  if (path) window.open(path, '_blank')
}

// 标签映射函数
const getTypeTagType = (type) => ({
  video: 'primary',
  article: 'success',
  post: 'warning',
  comment: 'info'
}[type] || 'info')

const getTypeText = (type) => ({
  video: '视频',
  article: '文章',
  post: '帖子',
  comment: '评论'
}[type] || '未知')

const getStatusTagType = (status) => ({
  approved: 'success',
  rejected: 'danger',
  pending: 'warning'
}[status] || 'info')

const getStatusText = (status) => ({
  approved: '已通过',
  rejected: '已拒绝',
  pending: '待审核'
}[status] || '未知')

// 页面加载
onMounted(() => {
  fetchContentList()
})
</script>

<style scoped>
/* 样式同原版，无改动 */
</style>


<style scoped>
.content-management-container {
  padding: 20px;
  background: linear-gradient(135deg, #f0f9f0 0%, #e6f3ff 100%);
  min-height: 100vh;
}

.content-management-container h1 {
  font-size: 32px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 30px;
  text-align: center;
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.search-card {
  margin-bottom: 30px;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border: none;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.search-card:hover {
  transform: translateY(-2px);
}

:deep(.search-card .el-card__body) {
  padding: 25px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #4b5563;
}

:deep(.el-button--primary) {
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  border: none;
  border-radius: 8px;
  font-weight: 500;
  padding: 10px 20px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.el-button--primary:hover) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(16, 185, 129, 0.3);
}

:deep(.el-button:not(.el-button--primary)) {
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.el-button:not(.el-button--primary):hover) {
  transform: translateY(-1px);
}

.table-card {
  margin-top: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border: none;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.table-card:hover {
  transform: translateY(-1px);
}

:deep(.table-card .el-card__body) {
  padding: 0;
}

:deep(.el-table) {
  border-radius: 8px;
  overflow: hidden;
}

:deep(.el-table th) {
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  color: white;
  font-weight: 600;
}

:deep(.el-table td) {
  border-bottom: 1px solid #e5e7eb;
}

:deep(.el-table .el-button) {
  border-radius: 6px;
  font-weight: 500;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.el-table .el-button:hover) {
  transform: translateY(-1px);
}

:deep(.el-table .el-button--success) {
  background: linear-gradient(135deg, #10b981 0%, #22c55e 100%);
  border: none;
}

:deep(.el-table .el-button--danger) {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  border: none;
}

:deep(.el-tag) {
  border-radius: 6px;
  font-weight: 500;
}

:deep(.el-tag--primary) {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border: none;
  color: white;
}

:deep(.el-tag--success) {
  background: linear-gradient(135deg, #10b981 0%, #047857 100%);
  border: none;
  color: white;
}

:deep(.el-tag--warning) {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  border: none;
  color: white;
}

:deep(.el-tag--danger) {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  border: none;
  color: white;
}

.pagination {
  margin-top: 20px;
  text-align: center;
  padding: 20px;
}

:deep(.el-pagination.is-background .el-pager li:not(.disabled).active) {
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  color: white;
}

:deep(.el-pagination.is-background .el-pager li:not(.disabled):hover) {
  color: #10b981;
}

:deep(.el-message-box) {
  border-radius: 12px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

:deep(.el-message-box__header) {
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  color: white;
  border-radius: 12px 12px 0 0;
  padding: 20px;
  margin: 0;
}

:deep(.el-message-box__title) {
  color: white;
  font-weight: 600;
}

:deep(.el-message-box__content) {
  padding: 30px;
}

:deep(.el-message-box__btns) {
  padding: 20px 30px;
  border-top: 1px solid #e5e7eb;
}

@media (max-width: 768px) {
  .content-management-container {
    padding: 15px;
  }
  
  .content-management-container h1 {
    font-size: 24px;
    margin-bottom: 20px;
  }
  
  :deep(.search-card .el-card__body) {
    padding: 20px;
  }
  
  :deep(.el-table .el-button) {
    margin-bottom: 5px;
    width: 100%;
  }
  
  :deep(.el-table .el-table-column--selection) {
    width: 40px !important;
  }
}
</style>