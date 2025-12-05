<template>
  <div class="submit-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1 class="page-title">发布知识文章</h1>
      <p class="page-subtitle">分享您的食品安全知识，帮助更多人了解健康生活</p>
    </div>

    <!-- 表单容器 -->
    <div class="form-container">
      <el-form
        ref="submitForm"
        :model="articleForm"
        :rules="formRules"
        label-width="100px"
        class="submit-form"
      >
        <!-- 文章标题 -->
        <el-form-item label="文章标题" prop="title">
          <el-input
            v-model="articleForm.title"
            placeholder="请输入文章标题"
            maxlength="100"
            show-word-limit
            class="form-input"
          />
        </el-form-item>

        <!-- 文章分类 -->
        <el-form-item label="文章分类" prop="category_id">
          <el-select
            v-model="articleForm.category_id"
            placeholder="请选择文章分类"
            class="form-select"
          >
            <el-option
              v-for="category in categories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>

        <!-- 作者姓名 -->
        <el-form-item label="作者姓名" prop="author">
          <el-input
            v-model="articleForm.author"
            placeholder="请输入作者姓名"
            maxlength="50"
            class="form-input"
          />
        </el-form-item>

        <!-- 文章摘要 -->
        <el-form-item label="文章摘要" prop="summary">
          <el-input
            v-model="articleForm.summary"
            type="textarea"
            :rows="4"
            placeholder="请输入文章摘要，简单介绍文章内容"
            maxlength="500"
            show-word-limit
            class="form-textarea"
          />
        </el-form-item>

        <!-- 文章内容 -->
        <el-form-item label="文章内容" prop="content">
          <el-input
            v-model="articleForm.content"
            type="textarea"
            :rows="12"
            placeholder="请输入详细的文章内容..."
            maxlength="10000"
            show-word-limit
            class="form-textarea content-textarea"
          />
        </el-form-item>

        <!-- 提交按钮 -->
        <el-form-item class="submit-buttons">
          <el-button
            type="primary"
            @click="submitArticle"
            :loading="submitting"
            size="large"
            class="submit-btn"
          >
            <el-icon><Document /></el-icon>
            提交文章
          </el-button>
          
          <el-button
            @click="resetForm"
            size="large"
            class="reset-btn"
          >
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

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
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Document, Refresh } from '@element-plus/icons-vue'
import KnowledgeAPI from '@/api/knowledge'

const router = useRouter()
const submitForm = ref(null)
const submitting = ref(false)

// 表单数据
const articleForm = reactive({
  title: '',
  category_id: '',
  author: '',
  summary: '',
  content: ''
})

// 分类列表
const categories = ref([])

// 表单验证规则
const formRules = {
  title: [
    { required: true, message: '请输入文章标题', trigger: 'blur' },
    { min: 5, max: 100, message: '标题长度应在5-100个字符之间', trigger: 'blur' }
  ],
  category_id: [
    { required: true, message: '请选择文章分类', trigger: 'change' }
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

// 提交文章
const submitArticle = async () => {
  if (!submitForm.value) return

  try {
    await submitForm.value.validate()
    
    submitting.value = true
    
    const response = await KnowledgeAPI.submitArticle({
      title: articleForm.title.trim(),
      category_id: articleForm.category_id,
      author: articleForm.author.trim(),
      summary: articleForm.summary.trim(),
      content: articleForm.content.trim()
    })

    if (response.data.success) {
      ElMessage.success('文章提交成功！等待管理员审核')
      
      // 重置表单
      resetForm()
      
      // 可选：跳转到我的文章页面
      setTimeout(() => {
        router.push('/knowledge/my-articles')
      }, 1500)
    }
  } catch (error) {
    console.error('提交文章失败:', error)
    ElMessage.error(error.response?.data?.message || '提交失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

// 重置表单
const resetForm = () => {
  if (submitForm.value) {
    submitForm.value.resetFields()
  }
}

// 页面加载时获取分类列表
onMounted(() => {
  fetchCategories()
})
</script>

<style scoped>
.submit-container {
  margin: 0 auto;
  padding: 24px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  min-height: calc(100vh - 120px);
}

/* 页面头部 */
.page-header {
  text-align: center;
  margin-bottom: 32px;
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
  margin: 0;
  font-weight: 500;
}

/* 表单容器 */
.form-container {
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 4px 20px rgba(30, 136, 229, 0.08);
  margin-bottom: 24px;
}

.submit-form {
  margin: 0;
}

.form-input,
.form-select,
.form-textarea {
  width: 100%;
}

.content-textarea :deep(.el-textarea__inner) {
  font-family: 'Microsoft YaHei', 'PingFang SC', sans-serif;
  line-height: 1.8;
  resize: vertical;
}

/* 提交按钮 */
.submit-buttons {
  margin-top: 32px;
  text-align: center;
}

.submit-btn {
  background: linear-gradient(135deg, #1E88E5 0%, #26A69A 100%);
  border: none;
  color: white;
  font-weight: 500;
  padding: 12px 32px;
  border-radius: 24px;
  margin-right: 16px;
  transition: all 0.3s ease;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(30, 136, 229, 0.3);
}

.reset-btn {
  border: 2px solid rgba(30, 136, 229, 0.3);
  color: #1E88E5;
  background: transparent;
  font-weight: 500;
  padding: 12px 32px;
  border-radius: 24px;
  transition: all 0.3s ease;
}

.reset-btn:hover {
  border-color: #1E88E5;
  background: rgba(30, 136, 229, 0.05);
  transform: translateY(-2px);
}

/* 提示信息 */
.notice-box {
  margin-top: 24px;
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

/* 表单项样式 */
:deep(.el-form-item__label) {
  font-weight: 600;
  color: #1e293b;
}

:deep(.el-input__wrapper) {
  border-radius: 8px;
  border: 1px solid rgba(30, 136, 229, 0.2);
  transition: all 0.3s ease;
}

:deep(.el-input__wrapper:hover) {
  border-color: rgba(30, 136, 229, 0.4);
}

:deep(.el-input__wrapper.is-focus) {
  border-color: #1E88E5;
  box-shadow: 0 4px 12px rgba(30, 136, 229, 0.15);
}

:deep(.el-select .el-input__wrapper) {
  border-radius: 8px;
}

:deep(.el-textarea__inner) {
  border-radius: 8px;
  border: 1px solid rgba(30, 136, 229, 0.2);
  transition: all 0.3s ease;
}

:deep(.el-textarea__inner:hover) {
  border-color: rgba(30, 136, 229, 0.4);
}

:deep(.el-textarea__inner:focus) {
  border-color: #1E88E5;
  box-shadow: 0 4px 12px rgba(30, 136, 229, 0.15);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .submit-container {
    padding: 16px;
  }
  
  .form-container {
    padding: 24px 16px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .submit-buttons {
    text-align: center;
  }
  
  .submit-btn,
  .reset-btn {
    width: 100%;
    margin-bottom: 12px;
  }
  
  .submit-btn {
    margin-right: 0;
  }
}
</style>