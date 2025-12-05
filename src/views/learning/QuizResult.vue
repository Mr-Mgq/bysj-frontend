<template>
  <div class="quiz-result-container">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="10" animated />
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="error-container">
      <el-result icon="error" title="加载失败" :sub-title="error">
        <template #extra>
          <el-button type="primary" @click="loadQuizResult">重新加载</el-button>
        </template>
      </el-result>
    </div>

    <!-- 正常内容 -->
    <div v-else>
      <div class="page-header">
        <h1>答题详情</h1>
        <p>查看您的答题结果和详细分析</p>
      </div>

      <!-- 答题结果概览 -->
      <el-card class="result-overview">
        <div class="overview-content">
          <div class="score-section">
            <el-progress
              type="dashboard"
              :percentage="resultData.score"
              :color="getScoreColor(resultData.score)"
              :width="120"
            >
              <template #default="{ percentage }">
                <span class="score-text">{{ percentage }}分</span>
              </template>
            </el-progress>
          </div>

          <div class="result-details">
            <h2>{{ resultData.title }}</h2>
            <div class="detail-grid">
              <div class="detail-item">
                <label>正确题数：</label>
                <span
                  >{{ resultData.correctCount }}/{{
                    resultData.totalQuestions
                  }}</span
                >
              </div>
              <div class="detail-item">
                <label>用时：</label>
                <span>{{ formatTime(resultData.timeSpent) }}</span>
              </div>
              <div class="detail-item">
                <label>完成时间：</label>
                <span>{{ formatDateTime(resultData.completionTime) }}</span>
              </div>
              <div class="detail-item">
                <label>通过状态：</label>
                <el-tag :type="resultData.passStatus ? 'success' : 'danger'">
                  {{ resultData.passStatus ? "通过" : "未通过" }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 题目详情 -->
      <el-card class="questions-section">
        <template #header>
          <div class="card-header">
            <span>题目详情</span>
            <el-button type="primary" @click="exportResult" :icon="Download"
              >导出结果</el-button
            >
          </div>
        </template>

        <div class="questions-list">
          <div
            v-for="(question, index) in resultData.questions"
            :key="question.id"
            class="question-item"
          >
            <div class="question-header">
              <span class="question-number">第{{ index + 1 }}题</span>
              <el-tag
                :type="question.isCorrect ? 'success' : 'danger'"
                size="small"
              >
                {{ question.isCorrect ? "正确" : "错误" }}
              </el-tag>
            </div>

            <div class="question-content">
              <p class="question-text">{{ question.content }}</p>

              <div class="options-list">
                <div
                  v-for="option in question.options"
                  :key="option.label"
                  class="option-item"
                  :class="{
                    'correct-option': option.isCorrect,
                    'user-answer': option.isUserAnswer,
                    'wrong-answer': option.isUserAnswer && !option.isCorrect,
                  }"
                >
                  <span class="option-label">{{ option.label }}.</span>
                  <span class="option-content">{{ option.content }}</span>
                  <span v-if="option.isCorrect" class="correct-mark">✓</span>
                  <span
                    v-if="option.isUserAnswer && !option.isCorrect"
                    class="wrong-mark"
                    >✗</span
                  >
                </div>
              </div>

              <div v-if="!question.isCorrect" class="explanation">
                <p>
                  <strong>解析：</strong
                  >{{ question.explanation || "暂无解析" }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <el-button @click="goBack">返回</el-button>
        <el-button type="primary" @click="retryQuiz">重新答题</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage, ElSkeleton, ElResult } from "element-plus";
import { Download } from "@element-plus/icons-vue";
import LearningAPI from "@/api/learning";

const route = useRoute();
const router = useRouter();

const resultData = ref({
  id: null,
  title: "",
  score: 0,
  correctCount: 0,
  totalQuestions: 0,
  timeSpent: 0,
  completionTime: "",
  passStatus: false,
  questions: [],
});

const loading = ref(true);
const error = ref("");

// 格式化时间
const formatTime = (seconds) => {
  if (!seconds) return "0秒";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (minutes > 0) {
    return `${minutes}分${remainingSeconds}秒`;
  }
  return `${remainingSeconds}秒`;
};

// 格式化日期时间
const formatDateTime = (dateTimeString) => {
  if (!dateTimeString) return "未知";

  try {
    const date = new Date(dateTimeString);
    return date
      .toLocaleString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      })
      .replace(/\//g, "-");
  } catch (error) {
    console.error("时间格式化错误:", error);
    return dateTimeString;
  }
};

// 获取分数颜色
const getScoreColor = (score) => {
  if (score >= 90) return "#67C23A";
  if (score >= 60) return "#E6A23C";
  return "#F56C6C";
};

// 加载答题结果
const loadQuizResult = async () => {
  const recordId = route.params.recordId;

  if (!recordId) {
    error.value = "记录ID不存在";
    loading.value = false;
    return;
  }

  try {
    loading.value = true;
    error.value = "";

    // 调用API获取答题记录详情
    const response = await LearningAPI.getQuizRecordDetail(recordId);

    if (response.data.success) {
      resultData.value = response.data.data;
    } else {
      error.value = response.data.message || "获取答题记录失败";

      // 如果API失败，使用模拟数据作为备用
      resultData.value = {
        id: recordId,
        title: "食品添加剂知识测试",
        score: 85,
        correctCount: 8,
        totalQuestions: 10,
        timeSpent: 480, // 8分钟
        completionTime: "2025-09-25 15:20:00",
        passStatus: true,
        questions: [
          {
            id: 1,
            content: "以下哪种食品添加剂是安全的？",
            isCorrect: true,
            explanation:
              "山梨酸钾是一种常用的食品防腐剂，在国家标准范围内使用是安全的。",
            options: [
              {
                label: "A",
                content: "山梨酸钾",
                isCorrect: true,
                isUserAnswer: true,
              },
              {
                label: "B",
                content: "苏丹红",
                isCorrect: false,
                isUserAnswer: false,
              },
              {
                label: "C",
                content: "三聚氰胺",
                isCorrect: false,
                isUserAnswer: false,
              },
              {
                label: "D",
                content: "孔雀石绿",
                isCorrect: false,
                isUserAnswer: false,
              },
            ],
          },
          {
            id: 2,
            content: "食品添加剂的主要作用是什么？",
            isCorrect: false,
            explanation:
              "食品添加剂的主要作用是改善食品品质和色、香、味，以及防腐、保鲜等。",
            options: [
              {
                label: "A",
                content: "增加食品重量",
                isCorrect: false,
                isUserAnswer: false,
              },
              {
                label: "B",
                content: "改善食品品质",
                isCorrect: true,
                isUserAnswer: false,
              },
              {
                label: "C",
                content: "降低食品成本",
                isCorrect: false,
                isUserAnswer: true,
              },
              {
                label: "D",
                content: "改变食品颜色",
                isCorrect: false,
                isUserAnswer: false,
              },
            ],
          },
        ],
      };
    }
  } catch (error) {
    console.error("加载答题结果失败:", error);
    error.value = "网络错误，请检查网络连接";

    // 网络错误时使用模拟数据
    resultData.value = {
      id: recordId,
      title: "食品添加剂知识测试",
      score: 85,
      correctCount: 8,
      totalQuestions: 10,
      timeSpent: 480,
      completionTime: "2025-09-25 15:20:00",
      passStatus: true,
      questions: [
        {
          id: 1,
          content: "以下哪种食品添加剂是安全的？",
          isCorrect: true,
          explanation:
            "山梨酸钾是一种常用的食品防腐剂，在国家标准范围内使用是安全的。",
          options: [
            {
              label: "A",
              content: "山梨酸钾",
              isCorrect: true,
              isUserAnswer: true,
            },
            {
              label: "B",
              content: "苏丹红",
              isCorrect: false,
              isUserAnswer: false,
            },
            {
              label: "C",
              content: "三聚氰胺",
              isCorrect: false,
              isUserAnswer: false,
            },
            {
              label: "D",
              content: "孔雀石绿",
              isCorrect: false,
              isUserAnswer: false,
            },
          ],
        },
      ],
    };
  } finally {
    loading.value = false;
  }
};

// 导出结果
const exportResult = () => {
  ElMessage.info("导出功能开发中...");
};

// 返回
const goBack = () => {
  router.go(-1);
};

// 重新答题
const retryQuiz = () => {
  // 这里需要获取对应的测试ID
  router.push(`/learning/quiz/${resultData.value.quizId || 1}`);
};

onMounted(() => {
  loadQuizResult();
});
</script>

<style scoped>
.quiz-result-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 30px;
}

.page-header h1 {
  font-size: 28px;
  color: #303133;
  margin: 0 0 10px;
}

.page-header p {
  font-size: 16px;
  color: #606266;
  margin: 0;
}

.result-overview {
  margin-bottom: 30px;
}

.overview-content {
  display: flex;
  align-items: center;
  gap: 40px;
}

.score-section {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.score-text {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.result-details h2 {
  font-size: 24px;
  color: #303133;
  margin: 0 0 20px;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.detail-item label {
  font-weight: 600;
  color: #606266;
  min-width: 80px;
}

.detail-item span {
  color: #303133;
}

.questions-section {
  margin-bottom: 30px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.questions-list {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.question-item {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 20px;
}

.question-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f0f0f0;
}

.question-number {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.question-content {
  margin-top: 15px;
}

.question-text {
  font-size: 16px;
  color: #303133;
  margin-bottom: 15px;
  line-height: 1.5;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 15px;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  background-color: #fafafa;
  position: relative;
}

.option-item.correct-option {
  background-color: #f0f9ff;
  border-color: #409eff;
}

.option-item.user-answer {
  background-color: #f0f9ff;
  border-color: #409eff;
}

.option-item.wrong-answer {
  background-color: #fef0f0;
  border-color: #f56c6c;
}

.option-label {
  font-weight: 600;
  color: #409eff;
  min-width: 20px;
}

.option-content {
  flex: 1;
  color: #303133;
}

.correct-mark,
.wrong-mark {
  font-weight: bold;
  font-size: 16px;
}

.correct-mark {
  color: #67c23a;
}

.wrong-mark {
  color: #f56c6c;
}

.explanation {
  margin-top: 15px;
  padding: 12px;
  background-color: #f8f9fa;
  border-radius: 4px;
  border-left: 4px solid #409eff;
}

.explanation p {
  margin: 0;
  color: #606266;
  line-height: 1.5;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 30px;
}

@media (max-width: 768px) {
  .overview-content {
    flex-direction: column;
    text-align: center;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }
}

/* 加载状态样式 */
.loading-container {
  padding: 40px 20px;
}

/* 错误状态样式 */
.error-container {
  padding: 40px 20px;
  text-align: center;
}
</style>
