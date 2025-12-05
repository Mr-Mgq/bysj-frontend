<template>
  <div class="quiz-detail-container">
    <div class="quiz-header">
      <el-button type="primary" @click="$router.back()" class="back-btn">
        <el-icon><arrow-left /></el-icon>
        返回
      </el-button>
      <div class="quiz-info">
        <h1>{{ quizInfo.title }}</h1>
        <div class="quiz-meta">
          <el-tag :type="getDifficultyType(quizInfo.difficulty)">
            {{ quizInfo.difficulty }}
          </el-tag>
          <span>{{ quizInfo.questionCount }} 题</span>
          <span v-if="quizInfo.timeLimit">限时 {{ quizInfo.timeLimit }} 分钟</span>
          <span>及格分数: {{ quizInfo.passingScore }} 分</span>
        </div>
      </div>
    </div>

    <div class="quiz-content">
      <div class="quiz-description" v-if="quizInfo.description">
        <h3>测试说明</h3>
        <p>{{ quizInfo.description }}</p>
      </div>

      <div class="quiz-questions" v-if="!showResult">
        <div class="question-item" v-for="(question, index) in questions" :key="question.id">
          <div class="question-header">
            <span class="question-number">第 {{ index + 1 }} 题</span>
            <span class="question-score">{{ question.score }} 分</span>
          </div>
          
          <div class="question-text">{{ question.question_text }}</div>
          
          <div class="question-options">
            <div v-for="(option, optIndex) in question.options" :key="optIndex" class="option-item">
              <el-radio 
                v-if="question.question_type === 'single'"
                v-model="userAnswers[question.id]"
                :label="option">
                {{ getOptionLabel(optIndex) }}. {{ option }}
              </el-radio>
              
              <el-checkbox 
                v-else
                v-model="userAnswers[question.id]"
                :label="option">
                {{ getOptionLabel(optIndex) }}. {{ option }}
              </el-checkbox>
            </div>
          </div>
        </div>

        <div class="quiz-actions">
          <el-button type="primary" size="large" @click="submitQuiz" :loading="submitting">
            提交答案
          </el-button>
          <el-button size="large" @click="$router.back()">取消</el-button>
        </div>
      </div>

      <div class="quiz-result" v-else>
        <div class="result-card" :class="result.isPassed ? 'passed' : 'failed'">
          <div class="result-icon">
            <el-icon v-if="result.isPassed" size="64" color="#67C23A">
              <success-filled />
            </el-icon>
            <el-icon v-else size="64" color="#F56C6C">
              <warning-filled />
            </el-icon>
          </div>
          
          <div class="result-info">
            <h2>{{ result.isPassed ? '恭喜通过测试！' : '很遗憾，未通过测试' }}</h2>
            <div class="score-info">
              <span class="score">得分: {{ result.totalScore }}</span>
              <span class="passing-score">及格分数: {{ result.passingScore }}</span>
            </div>
            <p v-if="result.isPassed">您已成功掌握相关知识！</p>
            <p v-else>建议重新学习相关内容后再进行测试。</p>
          </div>
        </div>

        <div class="answer-analysis" v-if="result.results">
          <h3>答案解析</h3>
          <div v-for="(item, index) in result.results" :key="item.questionId" class="analysis-item">
            <div class="analysis-question">
              <span>第 {{ index + 1 }} 题: </span>
              <span :class="item.isValid ? 'correct' : 'incorrect'">
                {{ item.isValid ? '✓ 正确' : '✗ 错误' }}
              </span>
            </div>
            <div class="analysis-explanation" v-if="item.explanation">
              {{ item.explanation }}
            </div>
          </div>
        </div>

        <div class="result-actions">
          <el-button type="primary" @click="restartQuiz">重新测试</el-button>
          <el-button @click="$router.push('/learning')">返回学习中心</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getContentDetail, getQuizQuestions, submitQuizAnswer } from '@/api/learning'
import { ArrowLeft, SuccessFilled, WarningFilled } from '@element-plus/icons-vue'

const route = useRoute()

const quizInfo = reactive({
  id: 0,
  title: '',
  difficulty: '',
  questionCount: 0,
  timeLimit: 0,
  passingScore: 60,
  description: ''
})

const questions = ref([])
const userAnswers = ref({})
const showResult = ref(false)
const submitting = ref(false)

const result = reactive({
  totalScore: 0,
  isPassed: false,
  passingScore: 60,
  results: []
})

// 获取测试详情
const fetchQuizDetail = async () => {
  try {
    const response = await getContentDetail(route.params.id)
    
    // 兼容两种响应格式：{success: true, data: {...}} 和 {code: 200, data: {...}}
    const isSuccess = response.data.success || response.data.code === 200
    
    if (isSuccess) {
      const data = response.data.data
      Object.assign(quizInfo, {
        id: data.id,
        title: data.title,
        difficulty: '初级', // 固定为初级难度
        questionCount: data.questionCount || 10,
        timeLimit: 0, // 不限时
        passingScore: data.passingScore || 60,
        description: data.summary || ''
      })

      // 获取题目（使用主表ID）
      await fetchQuizQuestions(data.id)
    }
  } catch (error) {
    console.error('获取测试详情失败:', error)
  }
}

// 获取测试题目
const fetchQuizQuestions = async (quizId) => {
  try {
    const response = await getQuizQuestions(quizId)
    
    // 兼容两种响应格式
    const isSuccess = response.data.success || response.data.code === 200
    
    if (isSuccess) {
      questions.value = response.data.data
      // 初始化答案对象
      questions.value.forEach(question => {
        userAnswers.value[question.id] = question.question_type === 'single' ? '' : []
      })
    }
  } catch (error) {
    console.error('获取测试题目失败:', error)
    console.error('错误详情:', error.response?.data || error.message)
  }
}

// 获取难度类型
const getDifficultyType = (difficulty) => {
  const types = {
    '初级': 'success',
    '中级': 'warning',
    '高级': 'danger'
  }
  return types[difficulty] || 'info'
}

// 获取选项标签
const getOptionLabel = (index) => {
  return String.fromCharCode(65 + index) // A, B, C, D...
}

// 提交测试
const submitQuiz = async () => {
  // 验证是否所有题目都已作答
  const unanswered = questions.value.filter(question => {
    const answer = userAnswers.value[question.id]
    return question.question_type === 'single' ? !answer : !answer || answer.length === 0
  })

  if (unanswered.length > 0) {
    ElMessage.warning(`还有 ${unanswered.length} 道题目未作答`)
    return
  }

  try {
    submitting.value = true

    // 计算得分（前端预览，最终以后端返回为准）
    let totalScore = 0
    let userScore = 0
    const results = []

    questions.value.forEach(question => {
      const userAnswer = userAnswers.value[question.id]
      const correctAnswers = question.correct_answers
      
      let isValid = false
      
      if (question.question_type === 'single') {
        // 单选题：比较单个答案
        isValid = userAnswer === correctAnswers[0]
      } else {
        // 多选题：比较答案数组（需要排序后比较）
        const userAnswerSorted = Array.isArray(userAnswer) ? [...userAnswer].sort() : []
        const correctAnswersSorted = [...correctAnswers].sort()
        isValid = JSON.stringify(userAnswerSorted) === JSON.stringify(correctAnswersSorted)
      }
      
      if (isValid) {
        userScore += question.score
      }
      
      totalScore += question.score
      
      results.push({
        questionId: question.id,
        isValid,
        explanation: question.explanation || ''
      })
    })

    // 获取用户ID
    const userId = localStorage.getItem('userId')
    if (!userId) {
      ElMessage.error('请先登录')
      return
    }

    // 提交答题结果
    const submitData = {
      userId: parseInt(userId),
      answers: Object.keys(userAnswers.value).map(questionId => {
        const question = questions.value.find(q => q.id === parseInt(questionId))
        const userAnswer = userAnswers.value[questionId]
        
        // 将选项内容转换为选项标签（A、B、C、D）
        let userAnswerLabel = userAnswer
        if (question && Array.isArray(question.options)) {
          const optionIndex = question.options.indexOf(userAnswer)
          if (optionIndex !== -1) {
            userAnswerLabel = String.fromCharCode(65 + optionIndex) // A, B, C, D
          }
        }
        
        return {
          questionId: parseInt(questionId),
          userAnswer: userAnswerLabel
        }
      }),
      timeSpent: 0 // 这里可以添加计时功能
    }
    const response = await submitQuizAnswer(quizInfo.id, submitData)
    
    if (response.data.success) {
      // 使用后端返回的结果
      const backendResult = response.data.data
      Object.assign(result, {
        totalScore: backendResult.totalScore,
        isPassed: backendResult.isPassed,
        passingScore: backendResult.passingScore,
        results: backendResult.results
      })
      
      showResult.value = true
    }
  } catch (error) {
    console.error('提交测试失败:', error)
    ElMessage.error('提交测试失败')
  } finally {
    submitting.value = false
  }
}

// 重新测试
const restartQuiz = () => {
  showResult.value = false
  userAnswers.value = {}
  questions.value.forEach(question => {
    userAnswers.value[question.id] = question.question_type === 'single' ? '' : []
  })
  result.totalScore = 0
  result.isPassed = false
  result.results = []
}

onMounted(() => {
  fetchQuizDetail()
})
</script>

<style scoped>
.quiz-detail-container {
  padding: 30px;
  margin: 0 auto;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  min-height: calc(100vh - 80px);
}

.quiz-header {
  display: flex;
  align-items: flex-start;
  margin-bottom: 40px;
  gap: 25px;
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  padding: 25px 30px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(16, 185, 129, 0.15);
  color: white;
}

:deep(.back-btn) {
  background: rgba(255, 255, 255, 0.2) !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  color: white !important;
  backdrop-filter: blur(10px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.back-btn:hover) {
  background: rgba(255, 255, 255, 0.3) !important;
  transform: translateY(-2px);
  box-shadow: 0 8px 15px -3px rgba(0, 0, 0, 0.1);
}

.quiz-info h1 {
  font-size: 32px;
  font-weight: 600;
  margin: 0 0 15px;
  line-height: 1.3;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.quiz-meta {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.quiz-meta span {
  color: #6b7280;
  font-size: 15px;
  font-weight: 500;
  padding: 6px 12px;
  background: #f9fafb;
  border-radius: 6px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.quiz-meta span:hover {
  background: linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%);
  color: #10b981;
  transform: translateY(-2px);
}

:deep(.el-tag) {
  border-radius: 6px;
  font-weight: 600;
  padding: 6px 12px;
}

.quiz-description {
  background: linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%);
  padding: 25px 30px;
  border-radius: 12px;
  margin-bottom: 40px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.quiz-description h3 {
  margin: 0 0 15px;
  color: #1f2937;
  font-size: 20px;
  font-weight: 600;
}

.quiz-description p {
  margin: 0;
  color: #6b7280;
  line-height: 1.6;
  font-size: 15px;
}

.question-item {
  background: white;
  border: none;
  border-radius: 12px;
  padding: 25px 30px;
  margin-bottom: 25px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.question-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(16, 185, 129, 0.15);
}

.question-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f3f4f6;
}

.question-number {
  font-weight: 600;
  color: #1f2937;
  font-size: 16px;
}

.question-score {
  color: #3b82f6;
  font-size: 15px;
  font-weight: 600;
  background: linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%);
  padding: 4px 12px;
  border-radius: 6px;
}

.question-text {
  font-size: 17px;
  line-height: 1.6;
  margin-bottom: 20px;
  color: #374151;
  font-weight: 500;
}

.option-item {
  margin: 12px 0;
}

.option-item :deep(.el-radio),
.option-item :deep(.el-checkbox) {
  display: block;
  margin: 8px 0;
  padding: 8px 12px;
  border-radius: 6px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.option-item :deep(.el-radio:hover),
.option-item :deep(.el-checkbox:hover) {
  background: #f9fafb;
}

.option-item :deep(.el-radio.is-checked),
.option-item :deep(.el-checkbox.is-checked) {
  background: linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%);
  border-radius: 6px;
}

.quiz-actions {
  text-align: center;
  margin-top: 40px;
  padding-top: 25px;
  border-top: 2px solid #f3f4f6;
}

.quiz-actions .el-button {
  margin: 0 12px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 500;
}

.quiz-result {
  text-align: center;
}

.result-card {
  background: white;
  border-radius: 16px;
  padding: 50px 40px;
  margin-bottom: 40px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
}

.result-card.passed {
  border-left: 6px solid #10b981;
}

.result-card.failed {
  border-left: 6px solid #f59e0b;
}

.result-icon {
  margin-bottom: 25px;
}

.result-info h2 {
  margin: 0 0 20px;
  color: #1f2937;
  font-size: 28px;
  font-weight: 600;
}

.score-info {
  display: flex;
  justify-content: center;
  gap: 25px;
  margin: 20px 0;
}

.score {
  font-size: 32px;
  font-weight: 700;
  color: #3b82f6;
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.passing-score {
  font-size: 18px;
  color: #6b7280;
  line-height: 40px;
  font-weight: 500;
}

.answer-analysis {
  text-align: left;
  margin: 40px 0;
}

.answer-analysis h3 {
  margin: 0 0 25px;
  color: #1f2937;
  font-size: 22px;
  font-weight: 600;
  text-align: center;
}

.analysis-item {
  background: white;
  border: none;
  border-radius: 12px;
  padding: 20px 25px;
  margin-bottom: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.analysis-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(16, 185, 129, 0.15);
}

.analysis-question {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.correct {
  color: #10b981;
  font-weight: 600;
  font-size: 16px;
}

.incorrect {
  color: #f59e0b;
  font-weight: 600;
  font-size: 16px;
}

.analysis-explanation {
  color: #6b7280;
  font-size: 15px;
  line-height: 1.6;
  padding: 12px 16px;
  background: #f9fafb;
  border-radius: 8px;
  border-left: 4px solid #10b981;
}

.result-actions {
  margin-top: 40px;
}

.result-actions .el-button {
  margin: 0 15px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 500;
}

/* 动画效果 */
.quiz-header,
.quiz-description,
.question-item,
.result-card,
.analysis-item {
  animation: fadeInUp 0.8s ease-out;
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
  .quiz-detail-container {
    padding: 20px 15px;
  }
  
  .quiz-header {
    flex-direction: column;
    align-items: flex-start;
    padding: 20px;
    margin-bottom: 30px;
  }
  
  .quiz-info h1 {
    font-size: 26px;
    text-align: center;
  }
  
  .quiz-meta {
    gap: 12px;
    justify-content: center;
  }
  
  .score-info {
    flex-direction: column;
    gap: 15px;
  }
  
  .question-item {
    padding: 20px;
    margin-bottom: 20px;
  }
  
  .result-card {
    padding: 30px 20px;
    margin-bottom: 30px;
  }
  
  .result-info h2 {
    font-size: 24px;
  }
  
  .score {
    font-size: 28px;
  }
  
  .analysis-item {
    padding: 15px 20px;
    margin-bottom: 15px;
  }
}

@media (max-width: 480px) {
  .quiz-info h1 {
    font-size: 22px;
  }
  
  .quiz-meta {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .question-text {
    font-size: 16px;
  }
  
  .result-info h2 {
    font-size: 20px;
  }
  
  .score {
    font-size: 24px;
  }
}
</style>