<template>
  <div class="knowledge-management-container">
    <!-- 页面标题 -->
    <PageHeader 
      title="食品安全知识库管理" 
      :icon="Notebook"
      description="管理食品安全知识文章和分类"
    >
    </PageHeader>

    <!-- 搜索和操作区域 -->
    <SearchForm 
      title="知识文章列表"
      :total="pagination.total"
      :model="searchForm"
      @search="searchArticles"
      @reset="resetSearch"
    >
      <template #actions>
        <el-button type="primary" @click="showAddDialog" :icon="Plus">
          新增文章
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
          <el-option label="待审核" value="0" />
          <el-option label="已发布" value="1" />
          <el-option label="已拒绝" value="2" />
        </el-select>
      </el-form-item>
    </SearchForm>

    <!-- 文章表格 -->
    <DataTable
      :data="articleList"
      :loading="loading"
      :total="pagination.total"
      :current-page="pagination.currentPage"
      :page-size="pagination.pageSize"
      :show-selection="false"
      :show-pagination="true"
      @size-change="handleSizeChange"
      @current-change="handlePageChange"
    >
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="title" label="标题" width="300" show-overflow-tooltip />
      <el-table-column prop="category_name" label="分类" width="150" align="center">
        <template #default="scope">
          <el-tag :type="getCategoryTagType(scope.row.category_id)" effect="light">
            {{ scope.row.category_name }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="author" label="作者" width="150" />
      <el-table-column prop="publish_date" label="发布时间" width="180" sortable>
        <template #default="scope">
          {{ formatDateTime(scope.row.publish_date) }}
        </template>
      </el-table-column>
      <el-table-column prop="view_count" label="阅读量" width="80" align="center" />
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="scope">
          <el-tag 
            :type="getStatusType(scope.row.status)" 
            effect="light"
          >
            {{ getStatusText(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" min-width="300" fixed="right" align="center">
        <template #default="scope">
          <!-- 待审核状态的操作 -->
          <template v-if="scope.row.status === 0">
            <el-button 
              size="small" 
              type="success" 
              @click="approveArticle(scope.row.id)"
              :icon="Check"
            >
              通过
            </el-button>
            <el-button 
              size="small" 
              type="warning" 
              @click="showRejectDialog(scope.row)"
              :icon="Close"
            >
              拒绝
            </el-button>
          </template>
          
          <!-- 已拒绝状态的操作 -->
          <template v-else-if="scope.row.status === 2">
            <el-button 
              size="small" 
              type="success" 
              @click="approveArticle(scope.row.id)"
              :icon="Check"
            >
              重新审核
            </el-button>
          </template>
          
          <!-- 已发布状态的操作 -->
          <template v-else>
            <el-button 
              size="small" 
              type="warning" 
              @click="changeArticleStatus(scope.row.id, 0)"
              :icon="Close"
            >
              下架
            </el-button>
          </template>
          
          <!-- 通用操作 -->
          <el-button 
            size="small" 
            type="primary" 
            @click="editArticle(scope.row)"
            :icon="Edit"
          >
            编辑
          </el-button>
          <el-button 
            size="small" 
            type="danger" 
            @click="deleteArticle(scope.row.id)"
            :icon="Delete"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </DataTable>

    <!-- 新增/编辑文章对话框 -->
    <el-dialog 
      v-model="editDialogVisible" 
      :title="isEdit ? '编辑文章' : '新增文章'" 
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
            <el-form-item label="文章标题" prop="title">
              <el-input 
                v-model="editForm.title" 
                placeholder="请输入文章标题"
                clearable
              />
            </el-form-item>
          </el-col>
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

        <el-form-item label="文章摘要" prop="summary">
          <el-input 
            v-model="editForm.summary" 
            type="textarea" 
            :rows="3" 
            placeholder="请输入文章摘要"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="文章内容" prop="content">
          <el-input 
            v-model="editForm.content" 
            type="textarea" 
            :rows="10" 
            placeholder="请输入文章内容"
            maxlength="10000"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="editForm.status">
            <el-radio :label="1">已发布</el-radio>
            <el-radio :label="0">草稿</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="saveArticle" 
            :loading="editLoading"
            :icon="Check"
          >
            {{ isEdit ? '保存修改' : '创建文章' }}
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 拒绝对话框 -->
    <el-dialog 
      v-model="rejectDialogVisible" 
      title="拒绝文章" 
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="{ reason: rejectReason }" label-width="80px">
        <el-form-item label="拒绝原因" prop="reason" required>
          <el-input 
            v-model="rejectReason" 
            type="textarea" 
            :rows="4" 
            placeholder="请输入拒绝原因，将告知提交者"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="rejectDialogVisible = false">取消</el-button>
          <el-button 
            type="danger" 
            @click="rejectArticle"
            :icon="Close"
          >
            拒绝文章
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageHeader from '@/components/common/PageHeader.vue'
import SearchForm from '@/components/common/SearchForm.vue'
import DataTable from '@/components/common/DataTable.vue'
import { 
  Notebook, 
  Search, 
  List, 
  Edit, 
  Delete, 
  Refresh,
  Plus,
  Check,
  Close
} from '@element-plus/icons-vue'
import KnowledgeAPI from '@/api/knowledge'

// 搜索表单
const searchForm = reactive({
  keyword: '',
  categoryId: '',
  status: ''
})

// 文章列表
const articleList = ref([])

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
  category_id: '',
  author: '',
  summary: '',
  content: '',
  publish_date: '',
  status: 1
})

// 拒绝对话框状态
const rejectDialogVisible = ref(false)
const rejectReason = ref('')
const rejectArticleId = ref('')

// 编辑表单验证规则
const editRules = {
  title: [
    { required: true, message: '请输入文章标题', trigger: 'blur' },
    { min: 2, max: 100, message: '标题长度应为2-100个字符', trigger: 'blur' }
  ],
  category_id: [
    { required: true, message: '请选择分类', trigger: 'change' }
  ],
  author: [
    { required: true, message: '请输入作者', trigger: 'blur' },
    { max: 50, message: '作者名称不能超过50个字符', trigger: 'blur' }
  ],
  summary: [
    { required: true, message: '请输入文章摘要', trigger: 'blur' },
    { min: 10, max: 500, message: '摘要长度应为10-500个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入文章内容', trigger: 'blur' },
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

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    0: '待审核',
    1: '已发布',
    2: '已拒绝'
  }
  return statusMap[status] || '未知状态'
}

// 获取状态标签类型
const getStatusType = (status) => {
  const typeMap = {
    0: 'warning',  // 待审核
    1: 'success',  // 已发布
    2: 'danger'    // 已拒绝
  }
  return typeMap[status] || 'info'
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
    const response = await KnowledgeAPI.getCategories()
    categories.value = response.data.data
  } catch (error) {
    console.error('获取分类列表失败:', error)
    ElMessage.error('获取分类列表失败')
  }
}

// 获取文章列表
const fetchArticleList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize
    }

    if (searchForm.keyword) params.keyword = searchForm.keyword
    if (searchForm.categoryId) params.categoryId = searchForm.categoryId
    if (searchForm.status) params.status = searchForm.status

    const response = await KnowledgeAPI.getAdminArticles(params)
    const { data: articlesData, pagination: paginationData } = response.data

    articleList.value = articlesData
    pagination.total = paginationData.total
    pagination.currentPage = paginationData.currentPage
    pagination.pageSize = paginationData.pageSize
  } catch (error) {
    console.error('获取文章列表失败:', error)
    ElMessage.error('获取文章列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索文章
const searchArticles = () => {
  pagination.currentPage = 1
  fetchArticleList()
}

// 重置搜索
const resetSearch = () => {
  searchForm.keyword = ''
  searchForm.categoryId = ''
  searchForm.status = ''
  searchArticles()
}

// 处理分页大小变化
const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  fetchArticleList()
}

// 处理分页变化
const handlePageChange = (page) => {
  pagination.currentPage = page
  fetchArticleList()
}

// 显示新增对话框
const showAddDialog = () => {
  isEdit.value = false
  editDialogVisible.value = true
  resetEditForm()
}

// 编辑文章
const editArticle = (article) => {
  isEdit.value = true
  editDialogVisible.value = true
  
  // 填充编辑表单
  Object.assign(editForm, {
    id: article.id,
    title: article.title,
    category_id: article.category_id,
    author: article.author,
    summary: article.summary,
    content: article.content,
    publish_date: article.publish_date,
    status: article.status
  })
}

// 重置编辑表单
const resetEditForm = () => {
  Object.assign(editForm, {
    id: '',
    title: '',
    category_id: '',
    author: '',
    summary: '',
    content: '',
    publish_date: new Date().toISOString().replace('T', ' ').substring(0, 19),
    status: 1
  })
}

// 保存文章
const saveArticle = async () => {
  if (!editFormRef.value) return
  
  try {
    await editFormRef.value.validate()
    editLoading.value = true
    
    if (isEdit.value) {
      // 更新文章
      await KnowledgeAPI.updateArticle(editForm.id, editForm)
      ElMessage.success('文章更新成功')
    } else {
      // 创建文章
      await KnowledgeAPI.createArticle(editForm)
      ElMessage.success('文章创建成功')
    }
    
    editDialogVisible.value = false
    fetchArticleList() // 刷新列表
  } catch (error) {
    if (error !== 'cancel') {
      console.error('保存文章失败:', error)
      ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
    }
  } finally {
    editLoading.value = false
  }
}

// 审核通过文章
const approveArticle = async (articleId) => {
  try {
    await ElMessageBox.confirm(
      '确定要通过这篇文章的审核吗？',
      '审核通过',
      {
        confirmButtonText: '通过',
        cancelButtonText: '取消',
        type: 'success'
      }
    )

    await KnowledgeAPI.updateArticleStatus(articleId, 1)
    ElMessage.success('文章审核通过')
    fetchArticleList() // 刷新列表
  } catch (error) {
    if (error !== 'cancel') {
      console.error('审核失败:', error)
      ElMessage.error('审核失败')
    }
  }
}

// 显示拒绝对话框
const showRejectDialog = (article) => {
  rejectArticleId.value = article.id
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

// 拒绝文章
const rejectArticle = async () => {
  if (!rejectReason.value.trim()) {
    ElMessage.warning('请输入拒绝原因')
    return
  }

  try {
    await KnowledgeAPI.updateArticleStatus(rejectArticleId.value, 2, rejectReason.value)
    ElMessage.success('文章已拒绝')
    rejectDialogVisible.value = false
    fetchArticleList() // 刷新列表
  } catch (error) {
    console.error('拒绝失败:', error)
    ElMessage.error('拒绝失败')
  }
}

// 修改文章状态
const changeArticleStatus = async (articleId, newStatus) => {
  try {
    await ElMessageBox.confirm(
      '确定要修改文章状态吗？',
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await KnowledgeAPI.updateArticleStatus(articleId, newStatus)
    ElMessage.success('状态修改成功')
    fetchArticleList() // 刷新列表
  } catch (error) {
    if (error !== 'cancel') {
      console.error('修改文章状态失败:', error)
      ElMessage.error('修改失败')
    }
  }
}


// 删除文章
const deleteArticle = async (articleId) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除该文章吗？此操作不可恢复',
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'error'
      }
    )

    await KnowledgeAPI.deleteArticle(articleId)
    ElMessage.success('删除成功')
    fetchArticleList() // 刷新列表
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除文章失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 页面加载时获取数据
onMounted(async () => {
  await fetchCategories()
  await fetchArticleList()
})
</script>

<style scoped>
.knowledge-management-container {
  padding: 20px;
  background: linear-gradient(135deg, #f0f9f0 0%, #e6f3ff 100%);
  min-height: 100vh;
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

/* 响应式设计 */
@media (max-width: 768px) {
  .knowledge-management-container {
    padding: var(--page-padding-mobile);
  }
}
</style>