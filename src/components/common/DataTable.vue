<template>
  <el-card class="data-table-card" shadow="never">
    <div class="table-container">
      <el-table
        v-loading="loading"
        :data="data"
        @selection-change="$emit('selection-change', $event)"
        border
        stripe
        class="data-table"
      >
        <el-table-column v-if="showSelection" type="selection" width="55" />
        <slot></slot>
      </el-table>

      <div v-if="showPagination" class="pagination-container">
        <el-pagination
          :current-page="currentPage"
          :page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @update:current-page="$emit('current-change', $event)"
          @update:page-size="$emit('size-change', $event)"
        />
      </div>
    </div>
  </el-card>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

defineProps({
  data: Array,
  loading: Boolean,
  total: Number,
  currentPage: Number,
  pageSize: Number,
  showSelection: Boolean,
  showPagination: Boolean
})

defineEmits(['selection-change', 'size-change', 'current-change'])
</script>

<style scoped>
.data-table-card {
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-lg);
  overflow: hidden;
}

.table-container {
  position: relative;
}

.data-table {
  width: 100%;
}

.data-table :deep(.el-table__header) {
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
}

.data-table :deep(.el-table__header th) {
  background: #22c55e;
  color: white;
  font-weight: 600;
  border-bottom: none;
}

.data-table :deep(.el-table__body tr:hover > td) {
  background-color: rgba(30, 136, 229, 0.08) !important;
}

.data-table :deep(.el-table--border) {
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-md);
}

.data-table :deep(.el-table--border .el-table__cell) {
  border-right: 1px solid var(--border-color);
}

.pagination-container {
  padding: var(--spacing-lg);
  display: flex;
  justify-content: center;
  border-top: 1px solid var(--border-color);
}

.pagination-container :deep(.el-pagination) {
  justify-content: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .data-table-card {
    margin: 0 var(--spacing-sm);
  }

  .data-table :deep(.el-table) {
    font-size: 14px;
  }

  .pagination-container {
    padding: var(--spacing-md);
  }

  .pagination-container :deep(.el-pagination) {
    flex-wrap: wrap;
    gap: var(--spacing-sm);
  }
}
</style>
