<template>
  <div class="statistics-container">
    <!-- 页面标题 -->
    <PageHeader 
      title="数据统计" 
      :icon="TrendCharts"
      description="查看系统各项数据统计和分析报告"
    />

    <!-- 时间范围选择 -->
    <div class="time-range-selector">
      <el-radio-group v-model="currentTimeRange">
        <el-radio-button v-for="item in timeRangeOptions" :key="item.value" :label="item.value">
          {{ item.label }}
        </el-radio-button>
      </el-radio-group>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon user-icon">
              <el-icon>
                <User />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-title">用户总数</div>
              <div class="stat-value">{{ stats.userCount }}</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon content-icon">
              <el-icon>
                <Document />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-title">内容总数</div>
              <div class="stat-value">{{ stats.contentCount }}</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon learning-icon">
              <el-icon>
                <Reading />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-title">学习记录</div>
              <div class="stat-value">{{ stats.learningCount }}</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon forum-icon">
              <el-icon>
                <ChatDotRound />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-title">论坛互动</div>
              <div class="stat-value">{{ stats.forumCount }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card class="chart-card">
          <div id="user-activity-chart" style="width: 100%; height: 400px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card">
          <div id="content-growth-chart" style="width: 100%; height: 400px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <div id="learning-data-chart" style="width: 100%; height: 400px;"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'
import PageHeader from '@/components/common/PageHeader.vue'
import { TrendCharts, User, Document, Reading, ChatDotRound } from '@element-plus/icons-vue'

// 统计数据
const stats = ref({
  userCount: 0,
  contentCount: 0,
  learningCount: 0,
  forumCount: 0
})

// 时间范围选项
const timeRangeOptions = [
  { value: 'week', label: '最近一周' },
  { value: 'month', label: '最近一月' },
  { value: 'quarter', label: '最近一季度' }
]

// 当前时间范围
const currentTimeRange = ref('week')

// 初始化图表
const initCharts = () => {
  // 用户活跃度图表
  const userActivityChart = echarts.init(document.getElementById('user-activity-chart'))
  userActivityChart.setOption({
    title: {
      text: '用户活跃度',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['新增用户', '活跃用户'],
      bottom: 0
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '新增用户',
        data: [20, 32, 18, 25, 37, 42, 28],
        type: 'line',
        smooth: true
      },
      {
        name: '活跃用户',
        data: [120, 132, 101, 134, 90, 230, 210],
        type: 'line',
        smooth: true
      }
    ]
  })

  // 内容增长图表
  const contentGrowthChart = echarts.init(document.getElementById('content-growth-chart'))
  contentGrowthChart.setOption({
    title: {
      text: '内容增长趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['视频', '文章', '帖子', '评论'],
      bottom: 0
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '视频',
        data: [120, 132, 101, 134, 90, 230, 210, 180, 150],
        type: 'line',
        smooth: true
      },
      {
        name: '文章',
        data: [80, 92, 81, 94, 70, 130, 110, 100, 90],
        type: 'line',
        smooth: true
      },
      {
        name: '帖子',
        data: [60, 72, 71, 74, 50, 110, 90, 80, 70],
        type: 'line',
        smooth: true
      },
      {
        name: '评论',
        data: [200, 212, 191, 214, 190, 230, 210, 180, 170],
        type: 'line',
        smooth: true
      }
    ]
  })

  // 学习数据图表
  const learningDataChart = echarts.init(document.getElementById('learning-data-chart'))
  learningDataChart.setOption({
    title: {
      text: '学习数据统计',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['视频观看', '文章阅读', '答题完成'],
      bottom: 0
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '视频观看',
        data: [320, 332, 301, 334, 390, 330, 320, 380, 350],
        type: 'line',
        smooth: true
      },
      {
        name: '文章阅读',
        data: [220, 232, 201, 234, 290, 230, 220, 280, 250],
        type: 'line',
        smooth: true
      },
      {
        name: '答题完成',
        data: [120, 132, 101, 134, 190, 130, 120, 180, 150],
        type: 'line',
        smooth: true
      }
    ]
  })

  // 窗口大小变化时重新调整图表大小
  window.addEventListener('resize', () => {
    userActivityChart.resize()
    contentGrowthChart.resize()
    learningDataChart.resize()
  })
}

// 模拟获取统计数据
const fetchStats = () => {
  // 实际项目中应该从API获取数据
  stats.value = {
    userCount: 1256,
    contentCount: 2847,
    learningCount: 3568,
    forumCount: 1289
  }
}

// 页面加载时获取数据并初始化图表
onMounted(() => {
  fetchStats()
  initCharts()
})
</script>

<style scoped>
.statistics-container {
  padding: 20px;
  background: linear-gradient(135deg, #f0f9f0 0%, #e6f3ff 100%);
  min-height: 100vh;
}

.time-range-selector {
  margin-bottom: 30px;
  text-align: center;
}

.time-range-selector {
  margin-bottom: 30px;
  text-align: center;
}

:deep(.el-radio-group) {
  background: white;
  padding: 8px;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

:deep(.el-radio-button__inner) {
  border-radius: 8px !important;
  font-weight: 500;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.el-radio-button__inner:hover) {
  transform: translateY(-1px);
}

:deep(.el-radio-button.is-active .el-radio-button__inner) {
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  border-color: transparent;
  color: white;
  box-shadow: 0 4px 15px -3px rgba(16, 185, 129, 0.3);
}

.stats-row {
  margin-bottom: 30px;
}

.stat-card {
  margin-bottom: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border: none;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: white;
}

.stat-card:hover {
  transform: translateY(-2px);
}

:deep(.stat-card .el-card__body) {
  padding: 25px;
}

.stat-content {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.stat-icon:hover {
  transform: scale(1.1);
}

.stat-icon.user-icon {
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  color: white;
  box-shadow: 0 8px 25px rgba(16, 185, 129, 0.3);
}

.stat-icon.content-icon {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: white;
  box-shadow: 0 8px 25px rgba(245, 158, 11, 0.3);
}

.stat-icon.learning-icon {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
  box-shadow: 0 8px 25px rgba(239, 68, 68, 0.3);
}

.stat-icon.forum-icon {
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
  color: white;
  box-shadow: 0 8px 25px rgba(139, 92, 246, 0.3);
}

.stat-icon .el-icon {
  font-size: 32px;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 16px;
  color: #6b7280;
  margin-bottom: 8px;
  font-weight: 500;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.chart-row {
  margin-bottom: 30px;
}

.chart-card {
  margin-bottom: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border: none;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: white;
}

.chart-card:hover {
  transform: translateY(-1px);
}

:deep(.chart-card .el-card__body) {
  padding: 25px;
}

/* 图表容器样式 */
#user-activity-chart,
#content-growth-chart,
#learning-data-chart {
  border-radius: 8px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .statistics-container {
    padding: 15px;
  }
  
  .statistics-container h1 {
    font-size: 24px;
    margin-bottom: 20px;
  }
  
  .stat-content {
    flex-direction: column;
    text-align: center;
  }
  
  .stat-icon {
    margin-right: 0;
    margin-bottom: 15px;
    width: 60px;
    height: 60px;
  }
  
  .stat-icon .el-icon {
    font-size: 28px;
  }
  
  .stat-value {
    font-size: 24px;
  }
  
  :deep(.chart-card .el-card__body) {
    padding: 20px;
  }
}
</style>