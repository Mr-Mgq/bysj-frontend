<template>
  <div class="quiz-question-management-container">
    <!-- 页面标题 -->
    <PageHeader 
      :title="`答题测试题目管理 - ${quizTitle}`" 
      icon="QuestionFilled"
      description="管理答题测试的题目和选项"
    >
      <template #actions>
        <el-button type="primary" @click="$router.back()" :icon="ArrowLeft">
          返回
        </el-button>
        <el-button type="primary" @click="handleAddQuestion" :icon="Plus">
          添加题目
        </el-button>
      </template>
    </PageHeader>

    <!-- 题目列表 -->
    <el-card class="question-card" shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <span class="header-title">
              <el-icon><List /></el-icon>
              题目列表
            </span>
            <el-tag type="info">共 {{ questions.length }} 道题目</el-tag>
          </div>
          <div class="header-right">
            <el-button type="primary" @click="handleAddQuestion" :icon="Plus">
              添加题目
            </el-button>
          </div>
        </div>
      </template>

      <el-table 
        v-loading="loading"
        :data="questions" 
        border 
        stripe
        style="width: 100%"
        :default-sort="{ prop: 'sort_order', order: 'ascending' }"
      >
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="question_text" label="题目内容" min-width="300" show-overflow-tooltip />
        <el-table-column prop="question_type" label="题型" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getQuestionTypeTagType(scope.row.question_type)" effect="light">
              {{ getQuestionTypeLabel(scope.row.question_type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="difficulty" label="难度" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getDifficultyTagType(scope.row.difficulty)" effect="light">
              {{ getDifficultyLabel(scope.row.difficulty) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="score" label="分值" width="80" align="center" />
        <el-table-column prop="sort_order" label="排序" width="80" align="center" />
        <el-table-column label="操作" width="200" fixed="right" align="center">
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
              type="danger" 
              @click="handleDelete(scope.row)"
              :icon="Delete"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 添加/编辑题目对话框 -->
    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="800px"
      :before-close="handleDialogClose"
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
        
        <el-form-item label="题目难度" prop="difficulty">
          <el-select v-model="questionForm.difficulty" placeholder="请选择难度">
            <el-option label="简单" value="easy" />
            <el-option label="中等" value="medium" />
            <el-option label="困难" value="hard" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="分值" prop="score">
          <el-input-number
            v-model="questionForm.score"
            :min="1"
            :max="20"
            placeholder="请输入分值"
          />
        </el-form-item>
        
        <el-form-item label="排序" prop="sort_order">
          <el-input-number
            v-model="questionForm.sort_order"
            :min="0"
            :max="100"
            placeholder="请输入排序"
          />
        </el-form-item>
        
        <!-- 选项配置 -->
        <el-form-item label="选项配置" v-if="questionForm.question_type !== 'true_false'">
          <div class="options-container">
            <div v-for="(option, index) in questionForm.options" :key="index" class="option-item">
              <el-input
                v-model="questionForm.options[index]"
                :placeholder="`选项 ${String.fromCharCode(65 + index)}`"
                style="width: 300px; margin-right: 10px;"
              />
              <el-button 
                type="danger" 
                size="small" 
                :icon="Minus"
                @click="removeOption(index)"
                v-if="questionForm.options.length > 2"
              >
                删除
              </el-button>
            </div>
            <el-button 
              type="primary" 
              size="small" 
              :icon="Plus"
              @click="addOption"
              v-if="questionForm.options.length < 6"
            >
              添加选项
            </el-button>
          </div>
        </el-form-item>
        
        <!-- 判断题选项 -->
        <el-form-item label="选项" v-if="questionForm.question_type === 'true_false'">
          <div class="true-false-options">
            <el-radio-group v-model="questionForm.correct_answers[0]">
              <el-radio label="A">正确</el-radio>
              <el-radio label="B">错误</el-radio>
            </el-radio-group>
          </div>
        </el-form-item>
        
        <!-- 正确答案 -->
        <el-form-item label="正确答案" prop="correct_answers">
          <div v-if="questionForm.question_type === 'single'" class="correct-answers">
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
          
          <div v-if="questionForm.question_type === 'multiple'" class="correct-answers">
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
        </el-form-item>
        
        <el-form-item label="答案解析" prop="explanation">
          <el-input
            v-model="questionForm.explanation"
            type="textarea"
            :rows="3"
            placeholder="请输入答案解析"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="handleDialogClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageHeader from '@/components/common/PageHeader.vue'
import { 
  ArrowLeft, Plus, List, Edit, Delete, Minus, QuestionFilled 
} from '@element-plus/icons-vue'
import { 
  getQuizQuestions, 
  addQuizQuestion, 
  updateQuizQuestion, 
  deleteQuizQuestion,
  getLearningContent
} from '@/api/admin/learning'

const route = useRoute()
const router = useRouter()

const contentId = route.params.id
const quizTitle = ref('')

// 题目列表
const questions = ref([])
const loading = ref(false)

// 对话框相关
const dialogVisible = ref(false)
const submitting = ref(false)
const questionFormRef = ref()

// 题目表单
const questionForm = reactive({
  id: '',
  question_text: '',
  question_type: 'single',
  options: ['', ''],
  correct_answers: [],
  explanation: '',
  score: 10,
  difficulty: 'medium',
  sort_order: 0
})

// 表单验证规则
const questionRules = {
  question_text: [{ required: true, message: '请输入题目内容', trigger: 'blur' }],
  question_type: [{ required: true, message: '请选择题目类型', trigger: 'change' }],
  correct_answers: [{ 
    required: true, 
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

// 计算属性
const dialogTitle = computed(() => questionForm.id ? '编辑题目' : '添加题目')

// 方法
const getQuestionTypeTagType = (type) => {
  const typeMap = {
    single: 'primary',
    multiple: 'success',
    true_false: 'warning'
  }
  return typeMap[type] || 'info'
}

const getQuestionTypeLabel = (type) => {
  const typeMap = {
    single: '单选题',
    multiple: '多选题',
    true_false: '判断题'
  }
  return typeMap[type] || type
}

const getDifficultyTagType = (difficulty) => {
  const difficultyMap = {
    easy: 'success',
    medium: 'warning',
    hard: 'danger'
  }
  return difficultyMap[difficulty] || 'info'
}

const getDifficultyLabel = (difficulty) => {
  const difficultyMap = {
    easy: '简单',
    medium: '中等',
    hard: '困难'
  }
  return difficultyMap[difficulty] || difficulty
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
    // 更新正确答案
    questionForm.correct_answers = questionForm.correct_answers.filter(answer => {
      const answerIndex = answer.charCodeAt(0) - 65
      return answerIndex < questionForm.options.length
    })
  }
}

// 获取题目列表
const fetchQuestions = async () => {
  try {
    loading.value = true
    const response = await getQuizQuestions(contentId)
    
    if (response.data.code === 200) {
      questions.value = response.data.data
    }
  } catch (error) {
    console.error('获取题目列表失败:', error)
    ElMessage.error('获取题目列表失败')
  } finally {
    loading.value = false
  }
}

// 获取测试标题
const fetchQuizTitle = async () => {
  try {
    const response = await getLearningContent(contentId)
    
    if (response.data.code === 200) {
      quizTitle.value = response.data.data.title
    }
  } catch (error) {
    console.error('获取测试标题失败:', error)
  }
}

// 添加题目
const handleAddQuestion = () => {
  Object.assign(questionForm, {
    id: '',
    question_text: '',
    question_type: 'single',
    options: ['', ''],
    correct_answers: [],
    explanation: '',
    score: 10,
    difficulty: 'medium',
    sort_order: questions.value.length
  })
  dialogVisible.value = true
}

// 编辑题目
const handleEdit = (question) => {
  Object.assign(questionForm, {
    id: question.id,
    question_text: question.question_text,
    question_type: question.question_type,
    options: [...question.options],
    correct_answers: [...question.correct_answers],
    explanation: question.explanation || '',
    score: question.score,
    difficulty: question.difficulty,
    sort_order: question.sort_order
  })
  dialogVisible.value = true
}

// 删除题目
const handleDelete = async (question) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这道题目吗？此操作不可恢复。',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const response = await deleteQuizQuestion(question.id)
    
    if (response.data.code === 200) {
      ElMessage.success('删除成功')
      fetchQuestions()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除题目失败:', error)
      ElMessage.error('删除题目失败')
    }
  }
}

// 提交表单
const handleSubmit = async () => {
  try {
    await questionFormRef.value.validate()
    submitting.value = true

    const questionData = {
      question_text: questionForm.question_text,
      question_type: questionForm.question_type,
      options: questionForm.options.filter(opt => opt.trim() !== ''),
      correct_answers: questionForm.correct_answers,
      explanation: questionForm.explanation,
      score: questionForm.score,
      difficulty: questionForm.difficulty,
      sort_order: questionForm.sort_order
    }

    if (questionForm.id) {
      // 编辑题目
      const response = await updateQuizQuestion(questionForm.id, questionData)
      
      if (response.data.code === 200) {
        ElMessage.success('更新成功')
        dialogVisible.value = false
        fetchQuestions()
      }
    } else {
      // 添加题目
      const response = await addQuizQuestion(contentId, questionData)
      
      if (response.data.code === 200) {
        ElMessage.success('添加成功')
        dialogVisible.value = false
        fetchQuestions()
      }
    }
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('提交失败')
  } finally {
    submitting.value = false
  }
}

// 关闭对话框
const handleDialogClose = () => {
  dialogVisible.value = false
  questionFormRef.value?.resetFields()
}

// 生命周期
onMounted(() => {
  fetchQuizTitle()
  fetchQuestions()
})
</script>

<style scoped>
.quiz-question-management-container {
  padding: var(--page-padding);
}

.options-container {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 10px;
}

.option-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.true-false-options {
  padding: 10px 0;
}

.correct-answers {
  padding: 10px 0;
}

@media (max-width: 768px) {
  .quiz-question-management-container {
    padding: var(--page-padding-mobile);
  }
}
</style>