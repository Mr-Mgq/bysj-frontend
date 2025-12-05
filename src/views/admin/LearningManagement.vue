<template>
  <div class="learning-management-container">
    <!-- 页面标题 -->
    <PageHeader 
      title="学习内容管理" 
      :icon="VideoPlay"
      description="管理视频、文章和答题测试等学习内容"
    >
    </PageHeader>

    <!-- 搜索和操作区域 -->
    <SearchForm 
      title="学习内容列表"
      :total="pagination.total"
      :model="searchForm"
      @search="searchContents"
      @reset="resetSearch"
    >
      <template #actions>
        <el-button type="primary" @click="handleAddContent" :icon="Plus">
          新增内容
        </el-button>
      </template>
      <el-form-item>
        <el-input 
          v-model="searchForm.title" 
          placeholder="搜索标题或描述" 
          clearable
          :prefix-icon="Search"
        />
      </el-form-item>
      <el-form-item>
        <el-select 
          v-model="searchForm.type" 
          placeholder="内容类型" 
          clearable
        >
          <el-option label="全部" value="" />
          <el-option v-for="item in contentTypes" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-select 
          v-model="searchForm.category" 
          placeholder="选择分类" 
          clearable
        >
          <el-option label="全部" value="" />
          <el-option v-for="item in categoryOptions" :key="item.value" :label="item.label" :value="item.value" />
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

    <!-- 内容表格 -->
    <DataTable
      :data="contentList"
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
      <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
      <el-table-column prop="type" label="类型" min-width="120" align="center">
        <template #default="scope">
          <el-tag :type="getTypeTagType(scope.row.type)" effect="light">
            {{ getTypeLabel(scope.row.type) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="category" label="分类" width="150" align="center">
        <template #default="scope">
          <el-tag :type="getCategoryTagType(scope.row.category)" effect="light">
            {{ getCategoryLabel(scope.row.category) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="videoUrl" label="视频文件" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <span v-if="scope.row.videoUrl">{{ getVideoFileName(scope.row.videoUrl) }}</span>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="duration" label="时长" width="100" align="center">
        <template #default="scope">
          {{ scope.row.duration || '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="view_count" label="浏览量" width="100" align="center" />
      <el-table-column prop="created_at" label="创建时间" width="180" sortable>
        <template #default="scope">
          {{ formatDateTime(scope.row.created_at) }}
        </template>
      </el-table-column>
      <el-table-column prop="updated_at" label="更新时间" width="180" sortable>
        <template #default="scope">
          {{ formatDateTime(scope.row.updated_at) }}
        </template>
      </el-table-column>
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
            @click="handleEdit(scope.row)"
            :icon="Edit"
          >
            编辑
          </el-button>
          <el-button 
            size="small" 
            type="success" 
            @click="handleToggleStatus(scope.row)" 
            :icon="Edit"
          >
            {{ scope.row.status ? '下架' : '上架' }}
          </el-button>
          <el-button 
            size="small" 
            type="danger" 
            @click="handleDelete(scope.row)"
            :icon="Delete"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </DataTable>
    
    <!-- 添加/编辑对话框 -->
    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="600px"
      :before-close="handleDialogClose"
    >
      <el-form
        ref="contentFormRef"
        :model="contentForm"
        :rules="contentRules"
        label-width="100px"
      >
        <el-form-item label="内容类型" prop="type">
          <el-select v-model="contentForm.type" placeholder="请选择类型" @change="handleTypeChange">
            <el-option
              v-for="item in contentTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="分类">
          <el-select v-model="contentForm.category" placeholder="请选择分类">
            <el-option
              v-for="item in categoryOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="标题" prop="title">
          <el-input v-model="contentForm.title" placeholder="请输入标题" />
        </el-form-item>
        
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="contentForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入内容描述"
          />
        </el-form-item>
        
        <el-form-item label="封面图" prop="coverImage">
          <el-upload
            class="cover-upload"
            :action="coverUploadUrl"
            :headers="uploadHeaders"
            :on-success="handleCoverSuccess"
            :on-error="handleCoverError"
            :before-upload="beforeCoverUpload"
            :show-file-list="false"
            accept="image/*"
            name="cover"
          >
            <template #trigger>
              <el-button type="primary">
                <el-icon><Upload /></el-icon>
                点击上传封面
              </el-button>
            </template>
            <template #tip>
              <div class="el-upload__tip">
                支持 jpg、png、gif 等图片格式，文件大小不超过 5MB
              </div>
            </template>
          </el-upload>
          
          <!-- 封面预览 -->
          <div v-if="contentForm.coverImage" class="cover-preview">
            <img :src="contentForm.coverImage" alt="封面图" class="cover-image" />
            <div class="cover-actions">
              <el-button type="text" @click="contentForm.coverImage = ''">删除</el-button>
            </div>
          </div>
        </el-form-item>
        
        <template v-if="contentForm.type === 'video'">
          <el-form-item label="视频文件" prop="videoUrl">
            <el-upload
              class="video-upload"
              :action="uploadUrl"
              :headers="uploadHeaders"
              :on-success="handleVideoSuccess"
              :on-error="handleVideoError"
              :before-upload="beforeVideoUpload"
              :show-file-list="false"
              accept="video/*"
              name="video"
            >
              <el-button type="primary">
                <el-icon><Upload /></el-icon>
                点击上传视频
              </el-button>
              <template #tip>
                <div class="el-upload__tip">
                  支持 mp4、avi、mov 等视频格式，文件大小不超过 300MB
                </div>
              </template>
            </el-upload>
            <div v-if="contentForm.videoUrl" class="uploaded-file">
              <el-icon><VideoPlay /></el-icon>
              {{ getVideoFileName(contentForm.videoUrl) }}
              <el-button type="text" @click="contentForm.videoUrl = ''">删除</el-button>
            </div>
          </el-form-item>
          <el-form-item label="视频时长" prop="duration">
            <el-input v-model="contentForm.duration" placeholder="上传视频后自动获取时长" readonly />
          </el-form-item>
        </template>
        
        <template v-if="contentForm.type === 'article'">
          <el-form-item label="文章内容" prop="content">
            <el-input
              v-model="contentForm.content"
              type="textarea"
              :rows="6"
              placeholder="请输入文章内容"
            />
          </el-form-item>
        </template>
        
        <template v-if="contentForm.type === 'quiz'">
          <el-form-item label="测试说明" prop="description">
            <el-input
              v-model="contentForm.description"
              type="textarea"
              :rows="3"
              placeholder="请输入测试说明"
            />
          </el-form-item>
          <el-form-item label="题目数量" prop="questionCount">
            <el-input-number
              v-model="contentForm.questionCount"
              :min="1"
              :max="50"
              placeholder="请输入题目数量"
            />
          </el-form-item>
          <el-form-item label="通过分数" prop="passingScore">
            <el-input-number
              v-model="contentForm.passingScore"
              :min="1"
              :max="100"
              placeholder="请输入通过分数"
            />
          </el-form-item>
          
          <!-- 题目管理区域 -->
          <el-form-item label="题目管理">
            <div class="quiz-questions-section">
              <div class="section-header">
                <span class="section-title">测试题目</span>
                <el-button type="primary" size="small" @click="addQuestion">
                  <el-icon><Plus /></el-icon>
                  添加题目
                </el-button>
              </div>
              
              <div v-if="contentForm.questions && contentForm.questions.length > 0" class="questions-list">
                <div v-for="(question, index) in contentForm.questions" :key="index" class="question-item">
                  <div class="question-header">
                    <span class="question-number">题目 {{ index + 1 }}</span>
                    <div class="question-actions">
                      <el-button type="text" @click="editQuestion(index)">编辑</el-button>
                      <el-button type="text" @click="removeQuestion(index)">删除</el-button>
                    </div>
                  </div>
                  <div class="question-content">
                    <p><strong>题目：</strong>{{ question.question_text }}</p>
                    <p><strong>题型：</strong>{{ getQuestionTypeLabel(question.question_type) }}</p>
                    <p><strong>分值：</strong>{{ question.score }}分</p>
                  </div>
                </div>
              </div>
              
              <div v-else class="empty-state">
                <el-empty description="暂无题目，请点击添加题目按钮开始创建" :image-size="80" />
              </div>
            </div>
          </el-form-item>
        </template>
        
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="contentForm.status">
            <el-radio label="draft">已下架</el-radio>
            <el-radio label="published">发布</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="handleDialogClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 题目管理对话框 -->
    <el-dialog
      :title="questionDialogTitle"
      v-model="questionDialogVisible"
      width="700px"
      :before-close="handleQuestionDialogClose"
    >
      <el-form
        ref="questionFormRef"
        :model="questionForm"
        :rules="questionRules"
        label-width="100px"
      >
        <el-form-item label="题目内容" prop="question_text">
          <el-input
            v-model="questionForm.question_text"
            type="textarea"
            :rows="3"
            placeholder="请输入题目内容"
          />
        </el-form-item>
        
        <el-form-item label="题目类型" prop="question_type">
          <el-select v-model="questionForm.question_type" placeholder="请选择题目类型">
            <el-option label="单选题" value="single" />
            <el-option label="多选题" value="multiple" />
            <el-option label="判断题" value="true_false" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="题目分值" prop="score">
          <el-input-number
            v-model="questionForm.score"
            :min="1"
            :max="20"
            placeholder="请输入分值"
          />
        </el-form-item>
        
        <el-form-item label="题目难度" prop="difficulty">
          <el-select v-model="questionForm.difficulty" placeholder="请选择难度">
            <el-option label="简单" value="easy" />
            <el-option label="中等" value="medium" />
            <el-option label="困难" value="hard" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="选项设置" v-if="questionForm.question_type !== 'true_false'">
          <div class="options-section">
            <div v-for="(option, index) in questionForm.options" :key="index" class="option-item">
              <el-input
                v-model="questionForm.options[index]"
                :placeholder="`选项 ${String.fromCharCode(65 + index)}`"
                style="width: 80%; margin-right: 10px;"
              />
              <el-button
                type="danger"
                size="small"
                :icon="Delete"
                @click="removeOption(index)"
                :disabled="questionForm.options.length <= 2"
              >
                删除
              </el-button>
            </div>
            <el-button type="primary" size="small" @click="addOption" :disabled="questionForm.options.length >= 6">
              <el-icon><Plus /></el-icon>
              添加选项
            </el-button>
          </div>
        </el-form-item>
        
        <el-form-item label="正确答案" prop="correct_answers">
          <div v-if="questionForm.question_type === 'single'" class="correct-answers-section">
            <el-radio-group v-model="questionForm.correct_answers[0]">
              <el-radio
                v-for="(option, index) in questionForm.options"
                :key="index"
                :label="String.fromCharCode(65 + index)"
              >
                {{ String.fromCharCode(65 + index) }}. {{ option }}
              </el-radio>
            </el-radio-group>
          </div>
          
          <div v-else-if="questionForm.question_type === 'multiple'" class="correct-answers-section">
            <el-checkbox-group v-model="questionForm.correct_answers">
              <el-checkbox
                v-for="(option, index) in questionForm.options"
                :key="index"
                :label="String.fromCharCode(65 + index)"
              >
                {{ String.fromCharCode(65 + index) }}. {{ option }}
              </el-checkbox>
            </el-checkbox-group>
          </div>
          
          <div v-else-if="questionForm.question_type === 'true_false'" class="correct-answers-section">
            <el-radio-group v-model="questionForm.correct_answers[0]">
              <el-radio label="A">正确</el-radio>
              <el-radio label="B">错误</el-radio>
            </el-radio-group>
          </div>
        </el-form-item>
        
        <el-form-item label="答案解析">
          <el-input
            v-model="questionForm.explanation"
            type="textarea"
            :rows="2"
            placeholder="请输入答案解析（可选）"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="handleQuestionDialogClose">取消</el-button>
        <el-button type="primary" @click="saveQuestion">保存题目</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh, Upload, VideoPlay, List, Search, Edit, Delete } from '@element-plus/icons-vue'
import { getLearningContents, createLearningContent, updateLearningContent, updateLearningContentStatus, deleteLearningContent, addQuizQuestion } from '@/api/admin/learning'

// 公共组件
import PageHeader from '@/components/common/PageHeader.vue'
import SearchForm from '@/components/common/SearchForm.vue'
import DataTable from '@/components/common/DataTable.vue'

// 内容类型选项
const contentTypes = [
  { value: 'video', label: '视频' },
  { value: 'article', label: '文章' },
  { value: 'quiz', label: '答题测试' }
]

// 分类选项
const categoryOptions = [
  { value: 'basic', label: '基础知识' },
  { value: 'safety', label: '安全标准' },
  { value: 'hygiene', label: '卫生规范' },
  { value: 'laws', label: '法律法规' },
  { value: 'cases', label: '案例分析' }
]

// 状态选项
const statusOptions = [
  { value: '0', label: '未发布' },
  { value: '1', label: '已发布' }
]

// 搜索表单
const searchForm = reactive({
  title: '',
  type: '',
  category: '',
  status: '',
  dateRange: []
})

// 内容列表
const contentList = ref([])
const loading = ref(false)

// 上传相关
const uploadUrl = ref(`http://localhost:3000/api/admin/learning/upload/video`)
const coverUploadUrl = ref(`http://localhost:3000/api/admin/learning/upload/cover`)
const uploadHeaders = ref({})

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 对话框相关
const dialogVisible = ref(false)
const submitting = ref(false)
const contentFormRef = ref()

// 内容表单
const contentForm = reactive({
  id: '',// 内容ID
  type: 'video',// 类型
  category: 'basic',// 分类
  title: '',// 标题
  description: '',// 描述
  coverImage: '',// 封面图片
  videoUrl: '',// 视频地址
  duration: '',// 视频时长
  content: '', // 文章内容
  questionCount: 10,// 题目数量
  passingScore: 60,// 通过分数
  status: 'published',// 0: 未发布，1: 已发布
  questions: [] //题目列表
})

// 题目管理相关
const questionDialogVisible = ref(false)
const questionFormRef = ref()
const editingQuestionIndex = ref(-1)

// 题目表单
const questionForm = reactive({
  question_text: '',
  question_type: 'single',
  options: ['', ''],
  correct_answers: [],
  explanation: '',
  score: 10,
  difficulty: 'medium'
})

// 题目表单验证规则
const questionRules = {
  question_text: [{ required: true, message: '请输入题目内容', trigger: 'blur' }],
  question_type: [{ required: true, message: '请选择题目类型', trigger: 'change' }],
  score: [{ required: true, message: '请输入分值', trigger: 'blur' }],
  difficulty: [{ required: true, message: '请选择难度', trigger: 'change' }],
  correct_answers: [{
    validator: (rule, value, callback) => {
      if (!value || value.length === 0) {
        callback(new Error('请选择正确答案'))
      } else {
        callback()
      }
    },
    trigger: 'change'
  }]
}

// 表单验证规则
const contentRules = {
  type: [{ required: true, message: '请选择内容类型', trigger: 'change' }],
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  description: [{ required: true, message: '请输入描述', trigger: 'blur' }]
}

// 计算属性
const dialogTitle = computed(() => contentForm.id ? '编辑学习内容' : '添加学习内容')
const questionDialogTitle = computed(() => editingQuestionIndex.value >= 0 ? '编辑题目' : '添加题目')

// 方法
const getTypeTagType = (type) => {
  const typeMap = {
    video: 'primary',
    article: 'success',
    quiz: 'warning'
  }
  return typeMap[type] || 'info'
}

const getTypeLabel = (type) => {
  const typeMap = {
    video: '视频',
    article: '文章',
    quiz: '答题测试'
  }
  return typeMap[type] || type
}

const getCategoryLabel = (category) => {
  const categoryMap = {
    basic: '基础知识',
    safety: '安全标准',
    hygiene: '卫生规范',
    laws: '法律法规',
    cases: '案例分析'
  }
  return categoryMap[category] || category
}

const getCategoryTagType = (category) => {
  const categoryTypeMap = {
    basic: 'primary',
    safety: 'success',
    hygiene: 'warning',
    laws: 'danger',
    cases: 'info'
  }
  return categoryTypeMap[category] || 'info'
}

const getStatusTagType = (status) => {
  const statusMap = {
    draft: 'info',
    published: 'success',
    archived: 'warning'
  }
  return statusMap[status] || 'info'
}

const getStatusLabel = (status) => {
  const statusMap = {
    draft: '已下架',
    published: '已发布',
    archived: '已归档'
  }
  return statusMap[status] || status
}

// 获取视频文件名
const getVideoFileName = (url) => {
  if (!url) return ''
  const parts = url.split('/')
  return parts[parts.length - 1] || url
}

// 视频上传前验证
const beforeVideoUpload = (file) => {
  const isVideo = file.type.startsWith('video/')
  const isLt300M = file.size / 1024 / 1024 < 300

  if (!isVideo) {
    ElMessage.error('只能上传视频文件!')
    return false
  }
  if (!isLt300M) {
    ElMessage.error('视频大小不能超过 300MB!')
    return false
  }
  return true
}

// 视频上传成功处理
const handleVideoSuccess = (response, file) => {
  console.log('视频上传响应:', response)
  if (response.code === 200) {
    contentForm.videoUrl = response.data.url
    // 自动获取视频时长（可选功能，失败不影响上传）
    getVideoDuration(file.raw).then(duration => {
      contentForm.duration = formatDuration(duration)
      console.log('视频时长获取成功:', duration)
    }).catch(error => {
      console.warn('获取视频时长失败（不影响上传）:', error.message)
      // 如果获取失败，设置默认时长或留空让用户手动输入
      contentForm.duration = '时长未知'
    })
    ElMessage.success('视频上传成功')
  } else {
    ElMessage.error(response.message || '视频上传失败')
  }
}

// 视频上传失败处理
const handleVideoError = (error) => {
  console.error('视频上传失败详情:', error)
  console.error('错误状态:', error.status)
  console.error('错误响应:', error.response)
  
  if (error.status === 404) {
    ElMessage.error('上传接口不存在，请检查服务器配置')
  } else if (error.status === 413) {
    ElMessage.error('文件太大，请选择小于300MB的视频')
  } else if (error.status === 415) {
    ElMessage.error('不支持的文件类型，请上传视频文件')
  } else {
    ElMessage.error('视频上传失败: ' + (error.message || '未知错误'))
  }
}

// 获取视频时长
const getVideoDuration = (file) => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video')
    video.preload = 'metadata'
    
    const timeout = setTimeout(() => {
      window.URL.revokeObjectURL(video.src)
      reject(new Error('获取视频时长超时'))
    }, 5000) // 5秒超时
    
    video.onloadedmetadata = () => {
      clearTimeout(timeout)
      window.URL.revokeObjectURL(video.src)
      resolve(video.duration)
    }
    
    video.onerror = () => {
      clearTimeout(timeout)
      window.URL.revokeObjectURL(video.src)
      reject(new Error('无法获取视频时长'))
    }
    
    try {
      video.src = URL.createObjectURL(file)
      video.load() // 强制加载
    } catch (error) {
      clearTimeout(timeout)
      reject(new Error('创建视频对象失败: ' + error.message))
    }
  })
}

// 格式化视频时长（秒转分钟）
const formatDuration = (seconds) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}分${remainingSeconds}秒`
}

// 格式化日期时间
const formatDateTime = (dateTimeStr) => {
  if (!dateTimeStr) return '-';
  
  try {
    const date = new Date(dateTimeStr);
    // 格式化为：YYYY-MM-DD HH:mm:ss
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  } catch (error) {
    console.warn('日期格式化失败:', error);
    return dateTimeStr; // 如果格式化失败，返回原始字符串
  }
}

// 封面上传前验证
const beforeCoverUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB!')
    return false
  }
  return true
}

// 封面上传成功处理
const handleCoverSuccess = (response, file) => {
  console.log('封面上传响应:', response)
  if (response.code === 200) {
    contentForm.coverImage = response.data.url
    ElMessage.success('封面上传成功')
  } else {
    ElMessage.error(response.message || '封面上传失败')
  }
}

// 封面上传失败处理
const handleCoverError = (error) => {
  console.error('封面上传失败详情:', error)
  console.error('错误状态:', error.status)
  console.error('错误响应:', error.response)
  
  if (error.status === 404) {
    ElMessage.error('上传接口不存在，请检查服务器配置')
  } else if (error.status === 413) {
    ElMessage.error('文件太大，请选择小于5MB的图片')
  } else if (error.status === 415) {
    ElMessage.error('不支持的文件类型，请上传图片文件')
  } else {
    ElMessage.error('封面上传失败: ' + (error.message || '未知错误'))
  }
}

// 获取内容列表
const fetchContentList = async () => {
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
    
    const response = await getLearningContents(params)
    console.log('获取内容列表成功:', response.data.data.contents)
    contentList.value = response.data.data.contents || []
    pagination.total = response.data.data.pagination.total || 0

  } catch (error) {
    ElMessage.error('获取内容列表失败')
    console.error('获取内容列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 搜索内容
const searchContents = () => {
  pagination.currentPage = 1
  fetchContentList()
}

// 重置搜索
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    if (key === 'dateRange') {
      searchForm[key] = []
    } else {
      searchForm[key] = ''
    }
  })
  searchContents()
}

// 处理分页变化
const handlePageChange = (page) => {
  pagination.currentPage = page
  fetchContentList()
}

const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  fetchContentList()
}

// 添加内容
const handleAddContent = () => {
  Object.keys(contentForm).forEach(key => {
    if (key === 'type') {
      contentForm[key] = 'video'
    } else if (key === 'category') {
      contentForm[key] = 'basic'
    } else if (key === 'status') {
      contentForm[key] = 'published'
    } else {
      contentForm[key] = ''
    }
  })
  contentForm.id = ''
  dialogVisible.value = true
}

// 编辑内容
const handleEdit = (row) => {
  // 转换后端字段到前端表单字段
  Object.assign(contentForm, {
    id: row.id,
    type: row.type,
    category: row.category || 'basic',
    title: row.title,
    description: row.summary, 
    coverImage: row.cover, 
    videoUrl: row.videoUrl || '',
    duration: row.duration || '',
    content: row.content || '',
    questionCount: row.questionCount || 10,
    passingScore: row.passingScore || 60,
    status: row.status === 1 ? 'published' : 'draft' // 后端1/0 -> 前端published/draft
  })
  dialogVisible.value = true
}

// 切换状态
const handleToggleStatus = async (row) => {
  // 前端状态映射：1 -> 已发布, 0 -> 未发布
  const newStatus = row.status === 1 ? 0 : 1
  const action = newStatus === 1 ? '发布' : '下架'
  
  try {
    await ElMessageBox.confirm(`确定要${action}该内容吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 使用专门的状态更新方法，避免更新其他字段
    await updateLearningContentStatus(row.id, newStatus)
    ElMessage.success(`${action}成功`)
    fetchContentList()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
    }
  }
}

// 删除内容
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该内容吗？此操作不可恢复。', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteLearningContent(row.id)
    ElMessage.success('删除成功')
    fetchContentList()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 类型变化处理
const handleTypeChange = (type) => {
  // 重置特定类型的字段
  if (type === 'video') {
    contentForm.videoUrl = ''
    contentForm.duration = ''
  } else if (type === 'article') {
    contentForm.content = ''
  } else if (type === 'quiz') {
    contentForm.questionCount = 10
    contentForm.passingScore = 60
    contentForm.questions = []
  }
}

// 题目类型标签映射
const getQuestionTypeLabel = (type) => {
  const typeMap = {
    single: '单选题',
    multiple: '多选题',
    true_false: '判断题'
  }
  return typeMap[type] || type
}

// 添加题目
const addQuestion = () => {
  editingQuestionIndex.value = -1
  resetQuestionForm()
  questionDialogVisible.value = true
}

// 编辑题目
const editQuestion = (index) => {
  editingQuestionIndex.value = index
  const question = contentForm.questions[index]
  
  // 复制题目数据到表单
  Object.assign(questionForm, {
    question_text: question.question_text,
    question_type: question.question_type,
    options: [...question.options],
    correct_answers: [...question.correct_answers],
    explanation: question.explanation || '',
    score: question.score,
    difficulty: question.difficulty
  })
  
  questionDialogVisible.value = true
}

// 删除题目
const removeQuestion = (index) => {
  contentForm.questions.splice(index, 1)
  // 更新题目数量
  contentForm.questionCount = contentForm.questions.length
}

// 重置题目表单
const resetQuestionForm = () => {
  Object.assign(questionForm, {
    question_text: '',
    question_type: 'single',
    options: ['', ''],
    correct_answers: [],
    explanation: '',
    score: 10,
    difficulty: 'medium'
  })
}

// 添加选项
const addOption = () => {
  if (questionForm.options.length < 6) {
    questionForm.options.push('')
  }
}

// 删除选项
const removeOption = (index) => {
  if (questionForm.options.length > 2) {
    questionForm.options.splice(index, 1)
    // 同时删除对应的正确答案
    const letter = String.fromCharCode(65 + index)
    questionForm.correct_answers = questionForm.correct_answers.filter(ans => ans !== letter)
  }
}

// 保存题目
const saveQuestion = async () => {
  if (!questionFormRef.value) return
  
  try {
    await questionFormRef.value.validate()
    
    // 处理判断题的选项
    if (questionForm.question_type === 'true_false') {
      questionForm.options = ['正确', '错误']
    }
    
    const questionData = { ...questionForm }
    
    if (editingQuestionIndex.value >= 0) {
      // 编辑现有题目
      contentForm.questions[editingQuestionIndex.value] = questionData
    } else {
      // 添加新题目
      contentForm.questions.push(questionData)
    }
    
    // 更新题目数量
    contentForm.questionCount = contentForm.questions.length
    
    questionDialogVisible.value = false
    ElMessage.success(editingQuestionIndex.value >= 0 ? '题目更新成功' : '题目添加成功')
  } catch (error) {
    if (error.errors) {
      ElMessage.error('请完善题目信息')
    }
  }
}

// 关闭题目对话框
const handleQuestionDialogClose = () => {
  questionDialogVisible.value = false
  questionFormRef.value?.resetFields()
}

// 对话框关闭处理
const handleDialogClose = () => {
  dialogVisible.value = false
  contentFormRef.value?.resetFields()
}

// 提交表单
const handleSubmit = async () => {
  if (!contentFormRef.value) return
  
  try {
    await contentFormRef.value.validate()
    submitting.value = true
    
    // 转换字段名以匹配后端API
    const formData = {
      type: contentForm.type,
      title: contentForm.title,
      cover: contentForm.coverImage, // 前端coverImage -> 后端cover
      summary: contentForm.description, // 前端description -> 后端summary
      author: '系统管理员',
      publish_date: new Date().toISOString().split('T')[0],
      status: contentForm.status === 'published' ? 1 : 0, // 前端published/draft -> 后端1/0
      category: contentForm.category || 'basic',
      duration: contentForm.duration || 0,
      videoUrl: contentForm.videoUrl || '',
      content: contentForm.content || '',
      questionCount: contentForm.questionCount || 10,
      passingScore: contentForm.passingScore || 60
    }
    
    let contentId = contentForm.id
    
    if (contentId) {
      // 更新现有内容
      await updateLearningContent(contentId, formData)
      ElMessage.success('更新成功')
    } else {
      // 创建新内容
      const response = await createLearningContent(formData)
      contentId = response.data.data.id // 获取新创建的内容ID
      ElMessage.success('添加成功')
    }
    
    // 如果是答题测试类型，保存题目到数据库
    if (contentForm.type === 'quiz' && contentForm.questions && contentForm.questions.length > 0) {
      await saveQuestionsToDatabase(contentId, contentForm.questions)
    }
    
    dialogVisible.value = false
    fetchContentList()
  } catch (error) {
    if (error.errors) {
      ElMessage.error('请完善表单信息')
    } else {
      ElMessage.error(contentForm.id ? '更新失败' : '添加失败')
    }
  } finally {
    submitting.value = false
  }
}

// 保存题目到数据库
const saveQuestionsToDatabase = async (contentId, questions) => {
  try {
    // 先删除该内容的所有现有题目
    // await deleteAllQuestions(contentId)
    
    // 批量保存题目
    for (const question of questions) {
      const questionData = {
        question_text: question.question_text,
        question_type: question.question_type,
        options: question.options,
        correct_answers: question.correct_answers,
        explanation: question.explanation || '',
        score: question.score || 10,
        difficulty: question.difficulty || 'medium'
      }
      
      await addQuizQuestion(contentId, questionData)
    }
    
    console.log(`成功保存 ${questions.length} 个题目到数据库`)
  } catch (error) {
    console.error('保存题目到数据库失败:', error)
    ElMessage.error('题目保存失败，请检查网络连接')
  }
}

// 刷新列表
const refreshList = () => {
  fetchContentList()
}

// 页面加载时获取数据
onMounted(() => {
  fetchContentList()
})
</script>

<style scoped>
.learning-management-container {
  padding: 20px;
  background: linear-gradient(135deg, #f0f9f0 0%, #e6f3ff 100%);
  min-height: 100vh;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .learning-management-container {
    padding: 16px;
  }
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

/* 封面图样式 */
.cover-image-container {
  width: 100%;
}

.cover-preview {
  position: relative;
  margin-bottom: 16px;
}

.cover-image {
  width: 100%;
  max-width: 300px;
  height: 200px;
  object-fit: cover;
  border-radius: 8px;
  border: 2px solid #e8f5e8;
  box-shadow: 0 2px 8px rgba(34, 197, 94, 0.1);
}

.cover-actions {
  position: absolute;
  top: 8px;
  right: 8px;
}

.cover-upload {
  width: 100%;
}

.video-upload {
  width: 100%;
}

.uploaded-file {
  margin-top: 10px;
  padding: 8px 12px;
  background: linear-gradient(135deg, #f0f9f0 0%, #e6f3ff 100%);
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid #e8f5e8;
}

.uploaded-file .el-icon {
  color: #22c55e;
}
</style>