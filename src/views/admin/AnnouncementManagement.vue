<template>
  <div class="announcement-management-container">
    <!-- 页面标题 -->
    <PageHeader 
      title="公告管理" 
      :icon="ChatDotRound"
      description="管理系统公告和通知信息"
    />

    <!-- 搜索表单 -->
    <SearchForm 
      :model="searchForm" 
      @search="searchAnnouncements"
      @reset="resetSearch"
    >
      <template #form-items>
        <el-form-item label="标题">
          <el-input v-model="searchForm.title" placeholder="请输入标题" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option v-for="item in announcementStatuses" :key="item.value" :label="item.label"
              :value="item.value" />
          </el-select>
        </el-form-item>
      </template>
      <template #actions>
        <el-button type="primary" @click="openAddDialog">新增公告</el-button>
      </template>
    </SearchForm>

    <!-- 公告表格 -->
    <DataTable 
      :data="announcementList" 
      :pagination="pagination"
      @page-change="handlePageChange"
      :loading="loading"
    >
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="title" label="标题" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag
            :type="scope.row.status === 'published' ? 'success' : scope.row.status === 'archived' ? 'info' : ''">
            {{ scope.row.status === 'published' ? '已发布' : scope.row.status === 'archived' ? '已归档' : '草稿' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="author" label="作者" width="120" />
      <el-table-column prop="createTime" label="创建时间" width="150" />
      <el-table-column prop="publishTime" label="发布时间" width="150" />
      <el-table-column label="操作" width="300">
        <template #default="scope">
          <el-button size="small" @click="openEditDialog(scope.row)">
            编辑
          </el-button>
          <el-button size="small" type="success" @click="publishAnnouncement(scope.row)"
            :disabled="scope.row.status === 'published'">
            发布
          </el-button>
          <el-button size="small" type="warning" @click="archiveAnnouncement(scope.row)"
            :disabled="scope.row.status === 'archived'">
            归档
          </el-button>
          <el-button size="small" type="danger" @click="deleteAnnouncement(scope.row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </DataTable>

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="announcementDialog.visible" :title="announcementDialog.title" width="600px">
      <el-form ref="formRef" :model="announcementDialog.form" :rules="announcementDialog.rules" label-position="top">
        <el-form-item label="标题" prop="title">
          <el-input v-model="announcementDialog.form.title" placeholder="请输入公告标题" />
        </el-form-item>

        <el-form-item label="内容" prop="content">
          <el-input v-model="announcementDialog.form.content" type="textarea" :rows="6" placeholder="请输入公告内容" />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-select v-model="announcementDialog.form.status" placeholder="请选择状态">
            <el-option v-for="item in announcementStatuses" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="announcementDialog.visible = false">取消</el-button>
          <el-button type="primary" @click="submitAnnouncement">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageHeader from '@/components/common/PageHeader.vue'
import SearchForm from '@/components/common/SearchForm.vue'
import DataTable from '@/components/common/DataTable.vue'
import { ChatDotRound } from '@element-plus/icons-vue'

// 公告状态
const announcementStatuses = [
  { value: 'published', label: '已发布' },
  { value: 'draft', label: '草稿' },
  { value: 'archived', label: '已归档' }
]

// 搜索表单
const searchForm = reactive({
  title: '',
  status: ''
})

// 公告列表
const announcementList = ref([])
const loading = ref(false)

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 新增/编辑对话框
const announcementDialog = reactive({
  visible: false,
  title: '新增公告',
  form: {
    id: null,
    title: '',
    content: '',
    status: 'draft',
    publishTime: ''
  },
  rules: {
    title: [
      { required: true, message: '请输入公告标题', trigger: 'blur' },
      { min: 5, max: 50, message: '标题长度应为5-50个字符', trigger: 'blur' }
    ],
    content: [
      { required: true, message: '请输入公告内容', trigger: 'blur' },
      { min: 10, max: 2000, message: '内容长度应为10-2000个字符', trigger: 'blur' }
    ]
  }
})

const formRef = ref(null)

// 模拟获取公告列表
const fetchAnnouncementList = () => {
  // 实际项目中应该从API获取数据
  const mockAnnouncements = []

  for (let i = 1; i <= 30; i++) {
    const status = announcementStatuses[i % announcementStatuses.length].value

    mockAnnouncements.push({
      id: i,
      title: `系统公告${i}`,
      content: `这是第${i}条系统公告的内容，用于测试公告管理功能。`,
      status: status,
      author: 'admin',
      createTime: `2025-09-${25 - (i % 25)}`,
      publishTime: status === 'published' ? `2025-09-${25 - (i % 25)}` : ''
    })
  }

  // 根据搜索条件筛选公告
  let filteredAnnouncements = mockAnnouncements

  if (searchForm.title) {
    filteredAnnouncements = filteredAnnouncements.filter(announcement =>
      announcement.title.includes(searchForm.title)
    )
  }

  if (searchForm.status) {
    filteredAnnouncements = filteredAnnouncements.filter(announcement =>
      announcement.status === searchForm.status
    )
  }

  announcementList.value = filteredAnnouncements
  pagination.total = filteredAnnouncements.length
}

// 搜索公告
const searchAnnouncements = () => {
  pagination.currentPage = 1
  fetchAnnouncementList()
}

// 重置搜索
const resetSearch = () => {
  searchForm.title = ''
  searchForm.status = ''
  searchAnnouncements()
}

// 处理分页变化
const handlePageChange = (page) => {
  pagination.currentPage = page
  fetchAnnouncementList()
}

// 打开新增公告对话框
const openAddDialog = () => {
  announcementDialog.title = '新增公告'
  announcementDialog.form = {
    id: null,
    title: '',
    content: '',
    status: 'draft',
    publishTime: ''
  }
  announcementDialog.visible = true
}

// 打开编辑公告对话框
const openEditDialog = (announcement) => {
  announcementDialog.title = '编辑公告'
  announcementDialog.form = {
    id: announcement.id,
    title: announcement.title,
    content: announcement.content,
    status: announcement.status,
    publishTime: announcement.publishTime
  }
  announcementDialog.visible = true
}

// 提交公告表单
const submitAnnouncement = () => {
  if (!formRef.value) return

  formRef.value.validate((valid) => {
    if (valid) {
      // 实际项目中应该调用API保存公告
      // 这里模拟保存成功
      setTimeout(() => {
        ElMessage.success('保存成功')
        announcementDialog.visible = false
        fetchAnnouncementList()
      }, 1000)
    }
  })
}

// 发布公告
const publishAnnouncement = (announcement) => {
  ElMessageBox.confirm(
    '确定要发布该公告吗？发布后将显示给所有用户',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    // 实际项目中应该调用API发布公告
    announcement.status = 'published'
    announcement.publishTime = new Date().toISOString().split('T')[0]
    ElMessage.success('发布成功')
  }).catch(() => { })
}

// 归档公告
const archiveAnnouncement = (announcement) => {
  ElMessageBox.confirm(
    '确定要归档该公告吗？归档后将不再显示给用户',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    // 实际项目中应该调用API归档公告
    announcement.status = 'archived'
    ElMessage.success('归档成功')
  }).catch(() => { })
}

// 删除公告
const deleteAnnouncement = (announcement) => {
  ElMessageBox.confirm(
    '确定要删除该公告吗？此操作不可恢复',
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    }
  ).then(() => {
    // 实际项目中应该调用API删除公告
    announcementList.value = announcementList.value.filter(item => item.id !== announcement.id)
    ElMessage.success('删除成功')
  }).catch(() => { })
}

// 页面加载时获取公告列表
onMounted(() => {
  fetchAnnouncementList()
})
</script>

<style scoped>
.announcement-management-container {
  padding: 20px;
  background: linear-gradient(135deg, #f0f9f0 0%, #e6f3ff 100%);
  min-height: 100vh;
}

@media (max-width: 768px) {
  .announcement-management-container {
    padding: var(--page-padding-mobile);
  }
}
</style>