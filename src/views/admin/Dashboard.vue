<template>
  <div class="dashboard-container">
    <!-- 页面标题 -->
    <PageHeader 
      title="管理控制台" 
      :icon="Monitor"
      description="系统概览和关键指标监控"
    />
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <StatCard 
          type="primary"
          :icon="User"
          :value="stats.userCount"
          label="用户总数"
          :trend="{ type: 'up', value: '+12%' }"
        />
      </el-col>
      
      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <StatCard 
          type="success"
          :icon="Document"
          :value="stats.contentCount"
          label="内容总数"
          :trend="{ type: 'up', value: '+8%' }"
        />
      </el-col>
      
      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <StatCard 
          type="warning"
          :icon="DocumentChecked"
          :value="stats.pendingReviewCount"
          label="待审核内容"
          :trend="{ type: 'down', value: '-5%' }"
        />
      </el-col>
      
      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <StatCard 
          type="danger"
          :icon="DataLine"
          :value="stats.todayActiveUsers"
          label="今日活跃用户"
          :trend="{ type: 'up', value: '+15%' }"
        />
      </el-col>
    </el-row>
    
    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card">
          <div id="user-growth-chart" style="width: 100%; height: 400px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <div id="content-distribution-chart" style="width: 100%; height: 400px;"></div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 最近活动 -->
    <el-card class="activity-card">
      <template #header>
        <div class="card-header">
          <span>最近活动</span>
        </div>
      </template>
      
      <el-timeline>
        <el-timeline-item
          v-for="(activity, index) in 5"
          :key="index"
          :timestamp="`2025-09-${25 - index}`"
        >
          <el-card>
            <h4>管理员操作</h4>
            <p>管理员审核了{{ 5 - index }}条内容</p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'
import { User, Document, DocumentChecked, DataLine, Monitor } from '@element-plus/icons-vue'

// 公共组件
import PageHeader from '@/components/common/PageHeader.vue'
import StatCard from '@/components/common/StatCard.vue'

// 统计数据
const stats = ref({
  userCount: 0,
  contentCount: 0,
  pendingReviewCount: 0,
  todayActiveUsers: 0
})

// 初始化图表
const initCharts = () => {
  // 用户增长图
  const userGrowthChart = echarts.init(document.getElementById('user-growth-chart'))
  userGrowthChart.setOption({
    title: { text: '用户增长趋势', left: 'center' },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月']
    },
    yAxis: { type: 'value' },
    series: [
      {
        data: [120, 200, 150, 80, 70, 110, 130, 180, 210],
        type: 'line',
        smooth: true,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(58, 77, 233, 0.8)' },
            { offset: 1, color: 'rgba(58, 77, 233, 0.1)' }
          ])
        }
      }
    ]
  })

  // 内容类型分布图
  const contentDistributionChart = echarts.init(document.getElementById('content-distribution-chart'))
  contentDistributionChart.setOption({
    title: { text: '内容类型分布', left: 'center' },
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [
      {
        name: '内容类型',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 1048, name: '视频' },
          { value: 735, name: '文章' },
          { value: 580, name: '问答' },
          { value: 484, name: '帖子' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  })

  // 响应式调整
  window.addEventListener('resize', () => {
    userGrowthChart.resize()
    contentDistributionChart.resize()
  })
}

// 模拟获取数据
const fetchStats = () => {
  stats.value = {
    userCount: 1256,
    contentCount: 2847,
    pendingReviewCount: 23,
    todayActiveUsers: 156
  }
}

// 页面加载
onMounted(() => {
  fetchStats()
  initCharts()
})
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
  background: linear-gradient(135deg, #f0f9f0 0%, #e6f3ff 100%);
  min-height: 100vh;
}
.stats-row {
  margin-bottom: 20px;
}
.chart-row {
  margin-bottom: 20px;
}
.chart-card {
  margin-bottom: 20px;
}
.activity-card {
  margin-top: 20px;
}
.card-header {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}
</style>
