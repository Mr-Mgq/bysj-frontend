<template>
  <div class="learning-record-management-container">
    <!-- 页面标题 -->
    <PageHeader 
      title="学习记录管理" 
      :icon="Document"
      description="管理系统中的学习记录数据"
    >
    </PageHeader>

    <!-- 搜索和操作区域 -->
    <SearchForm 
      title="学习记录列表"
      :total="pagination.total"
      :model="searchForm"
      @search="handleSearch"
      @reset="handleReset"
    >
      <template #actions>
        <el-button type="danger" @click="handleBatchDelete" :disabled="selectedRecords.length === 0">
          批量删除
        </el-button>
        <el-button type="primary" @click="handleExport" :icon="Download">
          导出数据
        </el-button>
      </template>
      
      <el-form-item>
        <el-input 
          v-model="searchForm.username" 
          placeholder="搜索用户名" 
          clearable
          :prefix-icon="Search"
        />
      </el-form-item>
      <el-form-item>
        <el-select 
          v-model="searchForm.type" 
          placeholder="学习类型" 
          clearable
        >
          <el-option label="全部" value="" />
          <el-option label="视频" value="video" />
          <el-option label="文章" value="article" />
          <el-option label="测试" value="quiz" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-select 
          v-model="searchForm.status" 
          placeholder="完成状态" 
          clearable
        >
          <el-option label="全部" value="" />
          <el-option label="已完成" value="completed" />
          <el-option label="进行中" value="in_progress" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-date-picker
          v-model="searchForm.dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
        />
      </el-form-item>
    </SearchForm>

    <!-- 数据表格 -->
    <DataTable
      :data="tableData"
      :loading="loading"
      :total="pagination.total"
      :current-page="pagination.currentPage"
      :page-size="pagination.pageSize"
      :show-selection="true"
      @selection-change="handleSelectionChange"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    >
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="username" label="用户" min-width="120">
        <template #default="{ row }">
          <div class="user-info">
            <el-avatar :size="32" :src="row.avatar ? `http://localhost:3000/uploads/avatars/${row.avatar}` : ''" />
            <span class="username">{{ row.username }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="title" label="学习内容" min-width="200">
        <template #default="{ row }">
          <div class="content-info">
            <el-tag :type="getTypeTagType(row.type)" size="small">
              {{ getTypeText(row.type) }}
            </el-tag>
            <span class="content-title">{{ row.title }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="progress" label="进度" width="120">
        <template #default="{ row }">
          <el-progress 
            :percentage="row.progress" 
            :status="row.completed ? 'success' : ''"
            :show-text="false"
          />
          <span class="progress-text">{{ row.progress }}%</span>
        </template>
      </el-table-column>
      <el-table-column prop="timeSpent" label="学习时长" width="120">
        <template #default="{ row }">
          {{ formatTime(row.timeSpent) }}
        </template>
      </el-table-column>
      <el-table-column prop="score" label="得分" width="100">
        <template #default="{ row }">
          <span v-if="row.score !== null" :class="getScoreClass(row.score)">
            {{ row.score }}分
          </span>
          <span v-else class="no-score">-</span>
        </template>
      </el-table-column>
      <el-table-column prop="lastViewTime" label="最后学习" width="180">
        <template #default="{ row }">
          {{ formatDateTime(row.lastViewTime) }}
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleViewDetail(row)">
            查看详情
          </el-button>
          <el-button type="warning" link @click="handleEdit(row)">
            编辑
          </el-button>
          <el-button type="danger" link @click="handleDelete(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </DataTable>

    <!-- 详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="学习记录详情"
      width="800px"
      :before-close="handleDetailClose"
    >
      <div v-if="currentRecord" class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="用户信息">
            <div class="user-detail">
              <el-avatar :size="40" :src="currentRecord.avatar" />
              <div class="user-info">
                <div class="username">{{ currentRecord.username }}</div>
                <div class="user-id">ID: {{ currentRecord.userId }}</div>
              </div>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="学习内容">
            <div class="content-detail">
              <el-tag :type="getTypeTagType(currentRecord.type)">
                {{ getTypeText(currentRecord.type) }}
              </el-tag>
              <div class="content-title">{{ currentRecord.title }}</div>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="学习进度">
            <el-progress 
              :percentage="currentRecord.progress" 
              :status="currentRecord.completed ? 'success' : ''"
            />
            <div class="progress-info">
              <span>进度: {{ currentRecord.progress }}%</span>
              <span v-if="currentRecord.completed" class="completed-text">已完成</span>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="学习时长">
            {{ formatTime(currentRecord.timeSpent) }}
          </el-descriptions-item>
          <el-descriptions-item label="得分" :span="2">
            <span v-if="currentRecord.score !== null" :class="getScoreClass(currentRecord.score)">
              {{ currentRecord.score }}分
            </span>
            <span v-else class="no-score">暂无得分</span>
          </el-descriptions-item>
          <el-descriptions-item label="开始时间">
            {{ formatDateTime(currentRecord.startTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="最后学习">
            {{ formatDateTime(currentRecord.lastViewTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="学习状态" :span="2">
            <el-tag :type="getStatusTagType(currentRecord.status)" size="large">
              {{ getStatusText(currentRecord.status) }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <!-- 如果是测试记录，显示详细答题情况 -->
        <div v-if="currentRecord.type === 'quiz' && currentRecord.quizDetails" class="quiz-details">
          <h3>答题详情</h3>
          <el-table :data="currentRecord.quizDetails" border>
            <el-table-column prop="question" label="题目" min-width="300" />
            <el-table-column prop="userAnswer" label="用户答案" width="100" />
            <el-table-column prop="correctAnswer" label="正确答案" width="100" />
            <el-table-column prop="isCorrect" label="结果" width="80">
              <template #default="{ row }">
                <el-tag :type="row.isCorrect ? 'success' : 'danger'">
                  {{ row.isCorrect ? '正确' : '错误' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleDetailClose">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Document, List, Download } from '@element-plus/icons-vue'
import * as LearningRecordAPI from '@/api/admin/learning-record'
import { formatTime, formatDateTime, getScoreClass } from '@/utils/format'

// 公共组件
import PageHeader from '@/components/common/PageHeader.vue'
import SearchForm from '@/components/common/SearchForm.vue'
import DataTable from '@/components/common/DataTable.vue'

const loading = ref(false)
const tableData = ref([])
const selectedRecords = ref([])
const detailDialogVisible = ref(false)
const currentRecord = ref(null)

// 搜索表单
const searchForm = reactive({
  username: '',
  type: '',
  status: '',
  dateRange: []
})

// 分页配置
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 获取学习记录列表
const fetchLearningRecords = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      ...searchForm
    }

    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }

    const response = await LearningRecordAPI.getLearningRecords(params)
    console.log('获取学习记录成功:', response)
    console.log('响应数据结构:', response.data.data)
    console.log('记录数据:', response.data.data.records)
    
    tableData.value = response.data.data.records || []
    pagination.total = parseInt(response.data.data.total) || 0
  } catch (error) {
    console.error('获取学习记录失败:', error)
    ElMessage.error('获取学习记录失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.currentPage = 1
  fetchLearningRecords()
}

// 重置搜索
const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  searchForm.dateRange = []
  pagination.currentPage = 1
  fetchLearningRecords()
}

// 表格选择
const handleSelectionChange = (selection) => {
  selectedRecords.value = selection
}

// 分页处理
const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  fetchLearningRecords()
}

const handleCurrentChange = (page) => {
  pagination.currentPage = page
  fetchLearningRecords()
}

// 查看详情
const handleViewDetail = async (record) => {
  try {
    const response = await LearningRecordAPI.getLearningRecordDetail(record.id)
    currentRecord.value = response.data
    detailDialogVisible.value = true
  } catch (error) {
    console.error('获取记录详情失败:', error)
    ElMessage.error('获取记录详情失败')
  }
}

// 编辑记录
const handleEdit = (record) => {
  ElMessage.info('编辑功能开发中...')
}

// 删除记录
const handleDelete = async (record) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户"${record.username}"的学习记录吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await LearningRecordAPI.deleteLearningRecord(record.id)
    ElMessage.success('删除成功')
    fetchLearningRecords()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 批量删除
const handleBatchDelete = async () => {
  if (selectedRecords.value.length === 0) {
    ElMessage.warning('请选择要删除的记录')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedRecords.value.length} 条学习记录吗？`,
      '确认批量删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const ids = selectedRecords.value.map(record => record.id)
    await LearningRecordAPI.batchDeleteLearningRecords(ids)
    ElMessage.success(`成功删除 ${ids.length} 条记录`)
    selectedRecords.value = []
    fetchLearningRecords()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量删除失败:', error)
      ElMessage.error('批量删除失败')
    }
  }
}

// 导出数据
const handleExport = async () => {
  try {
    const params = {
      ...searchForm
    }

    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }

    await LearningRecordAPI.exportLearningRecords(params)
    ElMessage.success('导出成功，文件正在下载中...')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

// 关闭详情对话框
const handleDetailClose = () => {
  detailDialogVisible.value = false
  currentRecord.value = null
}

// 工具函数
const getTypeTagType = (type) => {
  const typeMap = {
    video: 'primary',
    article: 'success',
    quiz: 'warning'
  }
  return typeMap[type] || 'info'
}

const getTypeText = (type) => {
  const typeMap = {
    video: '视频',
    article: '文章',
    quiz: '测试'
  }
  return typeMap[type] || '未知'
}

const getStatusTagType = (status) => {
  const statusMap = {
    completed: 'success',
    in_progress: 'warning',
    not_started: 'info'
  }
  return statusMap[status] || 'info'
}

const getStatusText = (status) => {
  const statusMap = {
    completed: '已完成',
    in_progress: '进行中',
    not_started: '未开始'
  }
  return statusMap[status] || '未知'
}
// 页面加载时获取数据
onMounted(() => {
  fetchLearningRecords()
})
</script>

<style scoped>
.learning-record-management-container {
  padding: 20px;
  background: linear-gradient(135deg, #f0f9f0 0%, #e6f3ff 100%);
  min-height: 100vh;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.username {
  font-weight: 500;
}

.content-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.content-title {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.progress-text {
  font-size: 12px;
  color: #909399;
  margin-left: 8px;
}

.score-high {
  color: #67c23a;
  font-weight: 600;
}

.score-medium {
  color: #e6a23c;
  font-weight: 600;
}

.score-low {
  color: #f56c6c;
  font-weight: 600;
}

.no-score {
  color: #909399;
  font-style: italic;
}

.detail-content {
  max-height: 600px;
  overflow-y: auto;
}

.user-detail {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-info .username {
  font-size: 16px;
  font-weight: 600;
}

.user-info .user-id {
  font-size: 12px;
  color: #909399;
}

.content-detail {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-info {
  margin-top: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.completed-text {
  color: #67c23a;
  font-weight: 600;
}

.quiz-details {
  margin-top: 20px;
}

.quiz-details h3 {
  margin-bottom: 15px;
  color: #303133;
}
</style>