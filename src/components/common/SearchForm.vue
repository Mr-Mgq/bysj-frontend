<template>
  <el-card class="search-form-card" shadow="never">
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <span class="header-title">
            <el-icon><Search /></el-icon>
            {{ title }}
          </span>
          <el-tag v-if="total" type="info">共 {{ total }} 条记录</el-tag>
        </div>
        <div v-if="$slots.actions" class="header-right">
          <slot name="actions"></slot>
        </div>
      </div>
    </template>

    <el-form :model="model" class="search-form">
      <div class="form-fields">
        <slot></slot>
      </div>
      <div class="form-buttons">
        <el-button type="primary" @click="$emit('search')" :icon="Search">
          搜索
        </el-button>
        <el-button @click="$emit('reset')">重置</el-button>
      </div>
    </el-form>
  </el-card>
</template>

<script setup>
import { Search } from '@element-plus/icons-vue'

const props = defineProps({
  title: { type: String, default: '搜索条件' },
  total: { type: [Number, String], default: 0 },
  model: { type: Object, required: true }
})

const emit = defineEmits(['search', 'reset'])
</script>

<style scoped>
.search-form-card {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}

.search-form {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.form-fields {
  display: flex;
  gap: 12px;
  flex: 1;
}

.form-fields ::v-deep(.el-form-item) {
  flex: 1;
  min-width: 120px;
}

.form-buttons {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

/* 响应式 */
@media (max-width: 768px) {
  .search-form {
    flex-direction: column;
    align-items: stretch;
  }

  .form-fields {
    flex-direction: column;
  }

  .form-fields ::v-deep(.el-form-item) {
    width: 100%;
  }

  .form-buttons {
    justify-content: flex-start;
  }
}
</style>
