<template>
  <div class="news-management-container">
    <!-- 页面标题 -->
    <PageHeader 
      title="新闻与辟谣管理" 
      :icon="Document"
      description="管理新闻内容和辟谣信息"
    >
    </PageHeader>

    <!-- 搜索和操作区域 -->
    <SearchForm 
      title="新闻列表" 
      :total="pagination.total" 
      :model="searchForm"
      @search="searchNews"
      @reset="resetSearch"
    >
      <template #actions>
        <el-button type="primary" @click="showAddDialog" :icon="Plus">
          新增新闻
        </el-button>
      </template>
      
      <el-form-item>
        <el-input 
          v-model="searchForm.keyword" 
          placeholder="搜索标题或内容" 
          clearable
          :prefix-icon="Search"
        />
      </el-form-item>
      <el-form-item>
        <el-select 
          v-model="searchForm.type" 
          placeholder="新闻类型" 
          clearable
        >
          <el-option label="全部" value="" />
          <el-option label="官方新闻" value="official" />
          <el-option label="谣言辟谣" value="rumor" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-select 
          v-model="searchForm.categoryId" 
          placeholder="选择分类" 
          clearable
        >
          <el-option 
            v-for="category in categories" 
            :key="category.id" 
            :label="category.name" 
            :value="category.id" 
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-select 
          v-model="searchForm.status" 
          placeholder="状态" 
          clearable
        >
          <el-option label="已发布" value="1" />
          <el-option label="已下架" value="0" />
        </el-select>
      </el-form-item>
    </SearchForm>

    <!-- 新闻表格 -->
    <DataTable 
      :data="newsList" 
      :loading="loading"
      :total="pagination.total"
      :current-page="pagination.currentPage"
      :page-size="pagination.pageSize"
      @size-change="handleSizeChange"
      @current-change="handlePageChange"
    >
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="author" label="作者" min-width="150" align="center" />
        <el-table-column prop="type" label="类型" min-width="120" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.type === 'official' ? 'primary' : 'warning'" effect="light">
              {{ scope.row.type === 'official' ? '官方新闻' : '谣言辟谣' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="category_name" label="分类" width="150" align="center">
          <template #default="scope">
            <el-tag :type="getCategoryTagType(scope.row.category_id)" effect="light">
              {{ scope.row.category_name }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="source" label="来源" min-width="200" />
        <el-table-column prop="publish_date" label="发布时间" width="180" sortable>
          <template #default="scope">
            {{ formatDateTime(scope.row.publish_date) }}
          </template>
        </el-table-column>
        <el-table-column prop="view_count" label="阅读量" width="100" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'warning'" effect="light">
              {{ scope.row.status === 1 ? '已发布' : '已下架' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="280" fixed="right" align="center">
          <template #default="scope">
            <el-button 
              size="small" 
              type="primary" 
              @click="editNews(scope.row)"
              :icon="Edit"
            >
              编辑
            </el-button>
            <el-button 
              size="small" 
              type="success" 
              @click="changeNewsStatus(scope.row.id, scope.row.status ? 0 : 1)" 
              :icon="Edit"
            >
              {{ scope.row.status ? '下架' : '上架' }}
            </el-button>
            <el-button 
              size="small" 
              type="danger" 
              @click="deleteNews(scope.row.id)"
              :icon="Delete"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
    </DataTable>

    <!-- 新增/编辑新闻对话框 -->
    <el-dialog 
      v-model="editDialogVisible" 
      :title="isEdit ? '编辑新闻' : '新增新闻'" 
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form 
        :model="editForm" 
        label-width="100px" 
        :rules="editRules" 
        ref="editFormRef"
        label-position="left"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="新闻标题" prop="title">
              <el-input 
                v-model="editForm.title" 
                placeholder="请输入新闻标题"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="新闻类型" prop="type">
              <el-select 
                v-model="editForm.type" 
                placeholder="请选择新闻类型"
                style="width: 100%"
              >
                <el-option label="官方新闻" value="official" />
                <el-option label="谣言辟谣" value="rumor" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="分类" prop="category_id">
              <el-select 
                v-model="editForm.category_id" 
                placeholder="请选择分类"
                style="width: 100%"
              >
                <el-option 
                  v-for="category in categories" 
                  :key="category.id" 
                  :label="category.name" 
                  :value="category.id" 
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="来源" prop="source">
              <el-input 
                v-model="editForm.source" 
                placeholder="请输入来源"
                clearable
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="作者" prop="author">
              <el-input 
                v-model="editForm.author" 
                placeholder="请输入作者"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发布时间" prop="publish_date">
              <el-date-picker
                v-model="editForm.publish_date"
                type="datetime"
                placeholder="选择发布时间"
                style="width: 100%"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="新闻摘要" prop="summary">
          <el-input 
            v-model="editForm.summary" 
            type="textarea" 
            :rows="3" 
            placeholder="请输入新闻摘要"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="新闻内容" prop="content">
          <el-input 
            v-model="editForm.content" 
            type="textarea" 
            :rows="10" 
            placeholder="请输入新闻内容"
            maxlength="10000"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="editForm.status">
            <el-radio :label="1">已发布</el-radio>
            <el-radio :label="0">已下架</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="saveNews" 
            :loading="editLoading"
            :icon="Check"
          >
            {{ isEdit ? '保存修改' : '创建新闻' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import { 
  Document, 
  Search, 
  Edit, 
  Delete, 
  Plus,
  Check
} from '@element-plus/icons-vue'
import NewsAPI from '@/api/news'
import PageHeader from '@/components/common/PageHeader.vue'
import SearchForm from '@/components/common/SearchForm.vue'
import DataTable from '@/components/common/DataTable.vue'

// 搜索表单
const searchForm = reactive({
  keyword: '',
  type: '',
  categoryId: '',
  status: ''
})

// 新闻列表
const newsList = ref([])

// 分类列表
const categories = ref([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 编辑对话框状态
const editDialogVisible = ref(false)
const editLoading = ref(false)
const isEdit = ref(false)
const editFormRef = ref()

// 编辑表单
const editForm = reactive({
  id: '',
  title: '',
  type: 'official',
  category_id: '',
  source: '',
  author: '',
  summary: '',
  content: '',
  publish_date: '',
  status: 1
})

// 编辑表单验证规则
const editRules = {
  title: [
    { required: true, message: '请输入新闻标题', trigger: 'blur' },
    { min: 2, max: 100, message: '标题长度应为2-100个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择新闻类型', trigger: 'change' }
  ],
  category_id: [
    { required: true, message: '请选择分类', trigger: 'change' }
  ],
  source: [
    { required: true, message: '请输入来源', trigger: 'blur' },
    { max: 100, message: '来源不能超过100个字符', trigger: 'blur' }
  ],
  author: [
    { required: true, message: '请输入作者', trigger: 'blur' },
    { max: 50, message: '作者名称不能超过50个字符', trigger: 'blur' }
  ],
  summary: [
    { required: true, message: '请输入新闻摘要', trigger: 'blur' },
    { min: 10, max: 500, message: '摘要长度应为10-500个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入新闻内容', trigger: 'blur' },
    { min: 50, message: '内容长度至少50个字符', trigger: 'blur' }
  ],
  publish_date: [
    { required: true, message: '请选择发布时间', trigger: 'change' }
  ]
}

// 加载状态
const loading = ref(false)

// 获取分类标签类型
const getCategoryTagType = (categoryId) => {
  const types = ['', 'success', 'warning', 'danger', 'info']
  return types[categoryId] || 'info'
}

// 时间格式化函数
const formatDateTime = (dateTimeString) => {
  if (!dateTimeString) return '未知'
  
  try {
    const date = new Date(dateTimeString)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).replace(/\//g, '-')
  } catch (error) {
    console.error('时间格式化错误:', error)
    return dateTimeString
  }
}

// 获取分类列表
const fetchCategories = async () => {
  try {
    const response = await NewsAPI.getNewsCategories()
    categories.value = response.data.data
  } catch (error) {
    console.error('获取分类列表失败:', error)
    ElMessage.error('获取分类列表失败')
  }
}

// 获取新闻列表
const fetchNewsList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize
    }

    if (searchForm.keyword) params.keyword = searchForm.keyword
    if (searchForm.type) params.type = searchForm.type
    if (searchForm.categoryId) params.categoryId = searchForm.categoryId
    if (searchForm.status) params.status = searchForm.status

    const response = await NewsAPI.getAdminNewsList(params)
    const { data: newsData, pagination: paginationData } = response.data

    newsList.value = newsData
    pagination.total = paginationData.total
    pagination.currentPage = paginationData.currentPage
    pagination.pageSize = paginationData.pageSize
  } catch (error) {
    console.error('获取新闻列表失败:', error)
    ElMessage.error('获取新闻列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索新闻
const searchNews = () => {
  pagination.currentPage = 1
  fetchNewsList()
}

// 重置搜索
const resetSearch = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.categoryId = ''
  searchForm.status = ''
  searchNews()
}

// 处理分页大小变化
const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  fetchNewsList()
}

// 处理分页变化
const handlePageChange = (page) => {
  pagination.currentPage = page
  fetchNewsList()
}

// 显示新增对话框
const showAddDialog = () => {
  isEdit.value = false
  editDialogVisible.value = true
  resetEditForm()
}

// 编辑新闻
const editNews = (news) => {
  isEdit.value = true
  editDialogVisible.value = true
  
  // 填充编辑表单
  Object.assign(editForm, {
    id: news.id,
    title: news.title,
    type: news.type,
    category_id: news.category_id,
    source: news.source,
    author: news.author,
    summary: news.summary,
    content: news.content,
    publish_date: news.publish_date,
    status: news.status
  })
}

// 重置编辑表单
const resetEditForm = () => {
  Object.assign(editForm, {
    id: '',
    title: '',
    type: 'official',
    category_id: '',
    source: '',
    author: '',
    summary: '',
    content: '',
    publish_date: new Date().toISOString().replace('T', ' ').substring(0, 19),
    status: 1
  })
}

// 保存新闻
const saveNews = async () => {
  if (!editFormRef.value) return
  
  try {
    await editFormRef.value.validate()
    editLoading.value = true
    
    if (isEdit.value) {
      // 更新新闻
      await NewsAPI.updateNews(editForm.id, editForm)
      ElMessage.success('新闻更新成功')
    } else {
      // 创建新闻
      await NewsAPI.createNews(editForm)
      ElMessage.success('新闻创建成功')
    }
    
    editDialogVisible.value = false
    fetchNewsList() // 刷新列表
  } catch (error) {
    if (error !== 'cancel') {
      console.error('保存新闻失败:', error)
      ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
    }
  } finally {
    editLoading.value = false
  }
}

// 修改新闻状态
const changeNewsStatus = async (newsId, newStatus) => {
  try {
    await NewsAPI.updateNews(newsId, { status: newStatus })
    ElMessage.success('状态修改成功')
    fetchNewsList() // 刷新列表
  } catch (error) {
    console.error('修改新闻状态失败:', error)
    ElMessage.error('修改失败')
  }
}

// 删除新闻
const deleteNews = async (newsId) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除该新闻吗？此操作不可恢复',
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'error'
      }
    )

    await NewsAPI.deleteNews(newsId)
    ElMessage.success('删除成功')
    fetchNewsList() // 刷新列表
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除新闻失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 页面加载时获取数据
onMounted(async () => {
  await fetchCategories()
  await fetchNewsList()
})
</script>

<style scoped>
.news-management-container {
  padding: 20px;
  background: linear-gradient(135deg, #f0f9f0 0%, #e6f3ff 100%);
  min-height: 100vh;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .news-management-container {
    padding: 16px;
  }
}

/* 表格行悬停效果 */
:deep(.el-table__row:hover) {
  background-color: #f0f9f0 !important;
}

/* 对话框样式优化 */
:deep(.el-dialog) {
  border-radius: 12px;
  border: 2px solid #e8f5e8;
}

:deep(.el-dialog__header) {
  border-bottom: 1px solid #e8f5e8;
  padding: 20px;
  margin: 0;
  background: linear-gradient(135deg, #f8fff8 0%, #f0f9ff 100%);
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-dialog__footer) {
  border-top: 1px solid #e8f5e8;
  padding: 20px;
  margin: 0;
}

/* 按钮样式优化 */
:deep(.el-button--primary) {
  background: linear-gradient(135deg, #22c55e 0%, #3b82f6 100%);
  border: none;
  border-radius: 6px;
}

:deep(.el-button--primary:hover) {
  background: linear-gradient(135deg, #16a34a 0%, #2563eb 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(34, 197, 94, 0.3);
}

/* 标签样式优化 */
:deep(.el-tag) {
  border-radius: 6px;
  font-weight: 500;
}

:deep(.el-tag--primary) {
  background: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%);
  border-color: #3b82f6;
  color: white;
}

:deep(.el-tag--success) {
  background: linear-gradient(135deg, #22c55e 0%, #4ade80 100%);
  border-color: #22c55e;
  color: white;
}

:deep(.el-tag--warning) {
  background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
  border-color: #f59e0b;
  color: white;
}
</style>