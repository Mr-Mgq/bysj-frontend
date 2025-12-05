<template>
  <el-card class="stat-card" :class="type" shadow="hover">
    <div class="stat-content">
      <div class="stat-icon">
        <el-icon :size="40">
          <component :is="icon" />
        </el-icon>
      </div>
      <div class="stat-info">
        <div class="stat-value">{{ value }}</div>
        <div class="stat-label">{{ label }}</div>
        <div v-if="trend" class="stat-trend" :class="trend.type">
          <el-icon :size="12">
            <ArrowUp v-if="trend.type === 'up'" />
            <ArrowDown v-else />
          </el-icon>
          <span>{{ trend.value }}</span>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup>
import { ArrowUp, ArrowDown } from '@element-plus/icons-vue'

const props = defineProps({
  type: {
    type: String,
    default: 'primary',
    validator: (value) =>
      ['primary', 'success', 'warning', 'danger', 'info'].includes(value)
  },
  icon: {
    type: Object,
    required: true
  },
  value: {
    type: [String, Number],
    required: true
  },
  label: {
    type: String,
    required: true
  },
  trend: {
    type: Object,
    default: null
  }
})
</script>

<style scoped>
.stat-card {
  border-radius: 12px;
  border: none;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.9);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 8px;
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
}

.stat-trend.up {
  color: #10b981;
}

.stat-trend.down {
  color: #ef4444;
}

/* 卡片类型样式 */
.stat-card.primary {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
}

.stat-card.success {
  background: linear-gradient(135deg, #10b981 0%, #047857 100%);
}

.stat-card.warning {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
}

.stat-card.danger {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
}

.stat-card.info {
  background: linear-gradient(135deg, #6b7280 0%, #374151 100%);
}

.stat-card.primary .stat-icon,
.stat-card.success .stat-icon,
.stat-card.warning .stat-icon,
.stat-card.danger .stat-icon,
.stat-card.info .stat-icon {
  color: inherit;
}

.stat-card.primary .stat-value,
.stat-card.primary .stat-label,
.stat-card.primary .stat-trend,
.stat-card.success .stat-value,
.stat-card.success .stat-label,
.stat-card.success .stat-trend,
.stat-card.warning .stat-value,
.stat-card.warning .stat-label,
.stat-card.warning .stat-trend,
.stat-card.danger .stat-value,
.stat-card.danger .stat-label,
.stat-card.danger .stat-trend,
.stat-card.info .stat-value,
.stat-card.info .stat-label,
.stat-card.info .stat-trend {
  color: white;
}
</style>
