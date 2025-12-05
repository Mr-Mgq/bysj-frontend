<template>
  <div class="knowledge-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">食品安全知识库</h1>
        <p class="page-subtitle">了解食品安全知识，保障健康生活</p>
        <div class="header-decoration">
          <div class="decoration-line"></div>
          <div class="decoration-dot"></div>
        </div>
      </div>
      <div class="header-actions">
        <el-button 
          type="primary" 
          @click="showAddDialog"
          class="submit-btn"
        >
          <el-icon><EditPen /></el-icon>
          发布文章
        </el-button>
        <el-button 
          @click="$router.push('/knowledge/my-articles')"
          class="my-articles-btn"
        >
          <el-icon><Document /></el-icon>
          我的文章
        </el-button>
      </div>
    </div>

    <!-- 分类导航 -->
    <div class="category-nav">
      <el-tabs v-model="activeCategory" @tab-change="changeCategory" class="custom-tabs">
        <el-tab-pane v-for="category in categories" :key="category.id" :label="category.name" :name="category.id">
          <div class="category-description">
            <el-icon :size="24">
              <component :is="category.icon" />
            </el-icon>
            <span>{{ category.description }}</span>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 搜索框 -->
    <div class="search-box">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索知识文章"
        :prefix-icon="Search"
        clearable
        @keyup.enter="searchArticles"
        class="custom-search"
      >
        <template #append>
          <el-button @click="searchArticles" class="search-btn"><span style="color: aliceblue;">搜索</span></el-button>
        </template>
      </el-input>
    </div>  

    <!-- 文章列表 -->
    <div class="article-list">
      <el-empty v-if="articles.length === 0 && !loading" description="暂无相关文章" />

      <div v-loading="loading" class="loading-container">
        <el-card v-for="article in articles" :key="article.id" class="article-card" shadow="hover">
          <div class="article-header">
            <h2 class="article-title">{{ article.title }}</h2>
            <div class="article-meta">
              <span class="meta-item">
                <el-icon><User /></el-icon>
                作者：{{ article.author }}
              </span>
              <span class="meta-item">
                <el-icon><Calendar /></el-icon>
                发布日期：{{ article.publishDate }}
              </span>
              <span class="meta-item">
                <el-icon><View /></el-icon>
                阅读量：{{ article.view_count }}
              </span>
            </div>
          </div>
          <div class="article-summary">
            {{ article.summary }}
          </div>
          <div class="article-footer">
            <el-button type="primary" @click="viewDetail(article.id)" class="read-btn">
              阅读全文
              <el-icon><ArrowRight /></el-icon>
            </el-button>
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

    <!-- 新增文章对话框 -->
    <el-dialog 
      v-model="editDialogVisible" 
      title="发布文章" 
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
          <el-col :span="24">
            <el-form-item label="作者" prop="author">
              <el-input 
                v-model="editForm.author" 
                placeholder="请输入作者姓名"
                clearable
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
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="saveArticle" 
            :loading="editLoading"
          >
            提交文章
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 提示信息 -->
    <div class="notice-box">
      <el-alert
        title="温馨提示"
        type="info"
        :closable="false"
        class="notice"
      >
        <template #default>
          <ul class="notice-list">
            <li>提交的文章将由管理员审核，审核通过后将在知识库中展示</li>
            <li>请确保文章内容真实、准确，符合食品安全相关规范</li>
            <li>禁止发布虚假信息、广告或违反法律法规的内容</li>
            <li>审核时间一般为1-3个工作日</li>
          </ul>
        </template>
      </el-alert>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Search, User, Calendar, View, ArrowRight, EditPen, Document } from '@element-plus/icons-vue'
import KnowledgeAPI from '@/api/knowledge.js'


const router = useRouter()
const route = useRoute()

// 知识分类
const categories = ref([])

// 当前选中的分类
const activeCategory = ref(1)

// 搜索关键词
const searchKeyword = ref('')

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

// 编辑对话框状态
const editDialogVisible = ref(false)
const editLoading = ref(false)
const editFormRef = ref()

// 编辑表单
const editForm = reactive({
  title: '',
  category_id: '',
  author: '',
  summary: '',
  content: ''
})

// 编辑表单验证规则
const editRules = {
  title: [
    { required: true, message: '请输入文章标题', trigger: 'blur' },
    { min: 5, max: 100, message: '标题长度应在5-100个字符之间', trigger: 'blur' }
  ],
  category_id: [
    { required: true, message: '请选择分类', trigger: 'change' }
  ],
  author: [
    { required: true, message: '请输入作者姓名', trigger: 'blur' },
    { min: 2, max: 50, message: '作者姓名长度应在2-50个字符之间', trigger: 'blur' }
  ],
  summary: [
    { required: true, message: '请输入文章摘要', trigger: 'blur' },
    { min: 20, max: 500, message: '摘要长度应在20-500个字符之间', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入文章内容', trigger: 'blur' },
    { min: 100, max: 10000, message: '文章内容长度应在100-10000个字符之间', trigger: 'blur' }
  ]
}

// 时间格式化函数
const formatDate = (dateString) => {
  if (!dateString) return '未知'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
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
const fetchArticles = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      categoryId: activeCategory.value,
      keyword: searchKeyword.value || undefined
    }

    const response = await KnowledgeAPI.getArticles(params)
    const { data: articlesData, pagination: paginationData } = response.data

    articles.value = articlesData.map(article => ({
      ...article,
      publishDate: formatDate(article.publish_date)
    }))
    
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

// 切换分类
const changeCategory = (categoryId) => {
  activeCategory.value = categoryId
  pagination.currentPage = 1
  fetchArticles()
}

// 搜索文章
const searchArticles = () => {
  pagination.currentPage = 1
  fetchArticles()
}

// 查看文章详情（带上当前分类和页码）
const viewDetail = (articleId) => {
  router.push({
    path: `/knowledge/detail/${articleId}`,
    query: {
      category: activeCategory.value,
      page: pagination.currentPage
    }
  })
}


// 页面加载时获取分类和文章列表
onMounted(async () => {
  await fetchCategories()
  
  // 检查URL参数，如果有分类或页码则设置
  if (route.query.category) {
    activeCategory.value = parseInt(route.query.category)
  }
  if (route.query.page) {
    pagination.currentPage = parseInt(route.query.page)
  }

  await fetchArticles()
})


// 处理分页变化
const handlePageChange = (page) => {
  pagination.currentPage = page
  fetchArticles()
}

// 显示新增对话框
const showAddDialog = () => {
  editDialogVisible.value = true
  resetEditForm()
}

// 重置编辑表单
const resetEditForm = () => {
  Object.assign(editForm, {
    title: '',
    category_id: '',
    author: '',
    summary: '',
    content: ''
  })
}

// 保存文章
const saveArticle = async () => {
  if (!editFormRef.value) return
  
  try {
    await editFormRef.value.validate()
    editLoading.value = true
    
    // 用户提交文章，使用submitArticle接口
    const response = await KnowledgeAPI.submitArticle({
      title: editForm.title.trim(),
      category_id: editForm.category_id,
      author: editForm.author.trim(),
      summary: editForm.summary.trim(),
      content: editForm.content.trim()
    })

    if (response.data.success) {
      ElMessage.success('文章提交成功！等待管理员审核')
      editDialogVisible.value = false
      resetEditForm()
    }
  } catch (error) {
    console.error('提交文章失败:', error)
    ElMessage.error(error.response?.data?.message || '提交失败，请稍后重试')
  } finally {
    editLoading.value = false
  }
}
</script>

<style scoped>
.knowledge-container {
  padding: 24px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  min-height: calc(100vh - 120px);
}

/* 页面头部 */
.page-header {
  margin-bottom: 32px;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.header-content {
  text-align: center;
  position: relative;
}

.header-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
}

.submit-btn {
  background: linear-gradient(135deg, #1E88E5 0%, #26A69A 100%);
  border: none;
  color: white;
  font-weight: 500;
  border-radius: 20px;
  padding: 10px 24px;
  transition: all 0.3s ease;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(30, 136, 229, 0.3);
}

.my-articles-btn {
  border: 2px solid rgba(30, 136, 229, 0.3);
  color: #1E88E5;
  background: transparent;
  font-weight: 500;
  border-radius: 20px;
  padding: 10px 24px;
  transition: all 0.3s ease;
}

.my-articles-btn:hover {
  border-color: #1E88E5;
  background: rgba(30, 136, 229, 0.05);
  transform: translateY(-2px);
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 12px;
  background: linear-gradient(135deg, #1E88E5 0%, #26A69A 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: -0.5px;
}

.page-subtitle {
  font-size: 16px;
  color: #64748b;
  margin: 0;
  font-weight: 500;
}

.header-decoration {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 16px;
  gap: 8px;
}

.decoration-line {
  width: 60px;
  height: 2px;
  background: linear-gradient(90deg, #1E88E5 0%, #26A69A 100%);
  border-radius: 1px;
}

.decoration-dot {
  width: 8px;
  height: 8px;
  background: linear-gradient(135deg, #1E88E5 0%, #26A69A 100%);
  border-radius: 50%;
}

/* 分类导航 */
.category-nav {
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

.category-description {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #64748b;
  padding: 16px 0;
  font-size: 14px;
}

.category-description .el-icon {
  color: #1E88E5;
}

/* 搜索框 */
.search-box {
  margin-bottom: 24px;
}

.custom-search :deep(.el-input-group__prepend) {
  background: linear-gradient(135deg, #1E88E5 0%, #26A69A 100%);
  border: none;
}

.custom-search :deep(.el-input__wrapper) {
  border-radius: 12px 0 0 12px;
  border: 1px solid rgba(30, 136, 229, 0.2);
  box-shadow: 0 2px 8px rgba(30, 136, 229, 0.1);
}

.custom-search :deep(.el-input__wrapper:hover) {
  border-color: rgba(30, 136, 229, 0.4);
  box-shadow: 0 4px 12px rgba(30, 136, 229, 0.15);
}

.custom-search :deep(.el-input__wrapper.is-focus) {
  border-color: #1E88E5;
  box-shadow: 0 4px 16px rgba(30, 136, 229, 0.2);
}

.search-btn {
  background: linear-gradient(135deg, #1E88E5 0%, #26A69A 100%);
  border: none;
  color: white;
  border-radius: 0 12px 12px 0;
  font-weight: 500;
  transition: all 0.3s ease;
}

.search-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(30, 136, 229, 0.3);
}

/* 文章列表 */
.article-list {
  margin-top: 24px;
  position: relative;
}

.loading-container {
  min-height: 300px;
}

.article-card {
  margin-bottom: 20px;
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

.article-header {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(30, 136, 229, 0.1);
}

.article-title {
  font-size: 20px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 12px;
  line-height: 1.4;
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
  justify-content: flex-end;
}

.read-btn {
  background: linear-gradient(135deg, #1E88E5 0%, #26A69A 100%);
  border: none;
  border-radius: 20px;
  padding: 10px 24px;
  font-weight: 500;
  color: white;
  box-shadow: 0 4px 12px rgba(30, 136, 229, 0.25);
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.read-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(30, 136, 229, 0.35);
}

.read-btn .el-icon {
  transition: transform 0.3s ease;
}

.read-btn:hover .el-icon {
  transform: translateX(4px);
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
  .knowledge-container {
    padding: 16px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .article-meta {
    gap: 12px;
  }
  
  .meta-item {
    font-size: 12px;
  }
  
  .custom-tabs :deep(.el-tabs__item) {
    padding: 0 12px;
    font-size: 13px;
  }
}

/* 滚动条美化 */
.knowledge-container::-webkit-scrollbar {
  width: 6px;
}

.knowledge-container::-webkit-scrollbar-track {
  background: rgba(30, 136, 229, 0.05);
  border-radius: 3px;
}

.knowledge-container::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #1E88E5 0%, #26A69A 100%);
  border-radius: 3px;
}

.knowledge-container::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #1976D2 0%, #00897B 100%);
}

/* 提示信息 */
.notice-box {
  margin-top: 24px;
  margin-bottom: 24px;
}

.notice {
  border-radius: 12px;
  border: 1px solid rgba(30, 136, 229, 0.2);
  background: rgba(30, 136, 229, 0.02);
}

.notice-list {
  margin: 0;
  padding-left: 20px;
  line-height: 1.8;
  color: #64748b;
}

.notice-list li {
  margin-bottom: 8px;
}

.notice-list li:last-child {
  margin-bottom: 0;
}
</style>