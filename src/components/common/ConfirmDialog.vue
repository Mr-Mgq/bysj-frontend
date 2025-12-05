<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="width"
    :before-close="handleClose"
    destroy-on-close
  >
    <div class="confirm-content">
      <el-icon v-if="type" :color="getIconColor" class="confirm-icon">
        <component :is="getIcon" />
      </el-icon>
      <div class="confirm-message">
        <p>{{ message }}</p>
      </div>
    </div>
    
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">{{ cancelText }}</el-button>
        <el-button :type="confirmButtonType" @click="handleConfirm" :loading="loading">
          {{ confirmText }}
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { QuestionFilled, WarningFilled, CircleCheck, InfoFilled } from '@element-plus/icons-vue'

const props = defineProps({
  title: {
    type: String,
    default: '确认操作'
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    default: 'warning', // warning, info, success, error
    validator: (value) => ['warning', 'info', 'success', 'error'].includes(value)
  },
  width: {
    type: String,
    default: '420px'
  },
  confirmText: {
    type: String,
    default: '确认'
  },
  cancelText: {
    type: String,
    default: '取消'
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['confirm', 'cancel', 'update:modelValue'])

const visible = ref(false)

const getIcon = computed(() => {
  const icons = {
    warning: WarningFilled,
    info: InfoFilled,
    success: CircleCheck,
    error: WarningFilled
  }
  return icons[props.type] || QuestionFilled
})

const getIconColor = computed(() => {
  const colors = {
    warning: '#E6A23C',
    info: '#409EFF',
    success: '#67C23A',
    error: '#F56C6C'
  }
  return colors[props.type] || '#E6A23C'
})

const confirmButtonType = computed(() => {
  const types = {
    warning: 'warning',
    info: 'primary',
    success: 'success',
    error: 'danger'
  }
  return types[props.type] || 'primary'
})

const open = () => {
  visible.value = true
}

const close = () => {
  visible.value = false
}

const handleConfirm = () => {
  emit('confirm')
}

const handleCancel = () => {
  emit('cancel')
  close()
}

const handleClose = (done) => {
  emit('cancel')
  done()
}

defineExpose({
  open,
  close
})
</script>

<style scoped>
.confirm-content {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-md);
  padding: var(--spacing-md) 0;
}

.confirm-icon {
  font-size: 24px;
  flex-shrink: 0;
}

.confirm-message {
  flex: 1;
}

.confirm-message p {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-primary);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--spacing-md);
}
</style>