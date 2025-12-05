<template>
  <div class="user-management-container">
    <!-- 页面标题 -->
    <PageHeader 
      title="用户管理" 
      :icon="User"
      description="管理系统中的用户账户和权限"
    >
    </PageHeader>

    <!-- 搜索和操作区域 -->
    <SearchForm 
      title="用户列表"
      :total="pagination.total"
      :model="searchForm"
      @search="searchUsers"
      @reset="resetSearch"
    > 
      <el-form-item>
        <el-input 
          v-model="searchForm.username" 
          placeholder="用户名" 
          clearable
          :prefix-icon="Search"
        />
      </el-form-item>
      <el-form-item>
        <el-select 
          v-model="searchForm.role" 
          placeholder="角色" 
          clearable
        >
          <el-option 
            v-for="item in roleOptions" 
            :key="item.value" 
            :label="item.label" 
            :value="item.value" 
          />
        </el-select>
      </el-form-item>
    </SearchForm>

    <!-- 数据表格 -->
    <DataTable
      :data="userList"
      :loading="loading"
      :total="pagination.total"
      :current-page="pagination.currentPage"
      :page-size="pagination.pageSize"
      :show-selection="false"
      @size-change="handleSizeChange"
      @current-change="handlePageChange"
    >
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="username" label="用户名" min-width="120">
        <template #default="{ row }">
          <div class="user-cell">
            <el-avatar :size="32" :src="row.avatar" class="user-avatar">
              {{ row.username.charAt(0).toUpperCase() }}
            </el-avatar>
            <span class="username">{{ row.username }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="email" label="邮箱" min-width="120" show-overflow-tooltip />
      <el-table-column prop="role" label="角色" min-width="120" align="center">
        <template #default="{ row }">
          <el-tag 
            :type="row.role === 'admin' ? 'danger' : 'primary'" 
            effect="light"
          >
            <el-icon v-if="row.role === 'admin'" style="margin-right: 4px">
              <Star />
            </el-icon>
            {{ row.role === 'admin' ? '管理员' : '普通用户' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="注册时间" width="180" sortable />
      <el-table-column prop="lastLogin" label="更新时间" width="180" />
      <el-table-column label="操作" width="200" fixed="right" align="center">
        <template #default="{ row }">
          <el-button 
            size="small" 
            type="primary" 
            @click="editUser(row)"
            :icon="Edit"
          >
            修改
          </el-button>
          <el-button 
            size="small" 
            type="danger" 
            @click="deleteUser(row.id)"
            :icon="Delete"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </DataTable>
    

    <!-- 编辑用户对话框 -->
    <el-dialog 
      v-model="editDialogVisible" 
      title="编辑用户信息" 
      :close-on-click-modal="false"
    >
      <el-form 
        :model="editForm" 
        label-width="100px" 
        :rules="editRules" 
        ref="editFormRef"
        label-position="left"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="用户名" prop="username">
              <el-input 
                v-model="editForm.username" 
                placeholder="请输入用户名"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input 
                v-model="editForm.email" 
                placeholder="请输入邮箱地址"
                clearable
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="角色" prop="role">
              <el-select 
                v-model="editForm.role" 
                placeholder="请选择角色"
                style="width: 100%"
              >
                <el-option 
                  v-for="item in roleOptions" 
                  :key="item.value" 
                  :label="item.label" 
                  :value="item.value" 
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="个人简介" prop="bio">
          <el-input 
            v-model="editForm.bio" 
            type="textarea" 
            :rows="4" 
            placeholder="请输入个人简介（可选）"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="saveEdit" 
            :loading="editLoading"
            :icon="Check"
          >
            保存修改
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  User, 
  Search, 
  Edit, 
  Delete,
  Star,
  Check
} from '@element-plus/icons-vue'
import UsersAPI from '@/api/users'
import { formatDateTime } from '@/utils/format'

// 公共组件
import PageHeader from '@/components/common/PageHeader.vue'
import SearchForm from '@/components/common/SearchForm.vue'
import DataTable from '@/components/common/DataTable.vue'

// 搜索表单
const searchForm = reactive({
  username: '',
  role: ''
})

// 用户列表
const userList = ref([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 角色选项
const roleOptions = [
  { value: 'admin', label: '管理员' },
  { value: 'user', label: '普通用户' }
]

// 编辑对话框状态
const editDialogVisible = ref(false)
const editLoading = ref(false)
const editFormRef = ref()

// 编辑表单
const editForm = reactive({
  id: '',
  username: '',
  email: '',
  role: '',
  bio: ''
})

// 编辑表单验证规则
const editRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度应为3-20个字符', trigger: 'blur' },
    { 
      pattern: /^[a-zA-Z0-9_]+$/,
      message: '用户名只能包含字母、数字和下划线',
      trigger: 'blur'
    }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' },
    { 
      pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      message: '请输入有效的邮箱地址',
      trigger: 'blur'
    }
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' }
  ],
  bio: [
    { max: 200, message: '个人简介不能超过200个字符', trigger: 'blur' }
  ]
}

// 加载状态
const loading = ref(false)

// 获取用户列表
const fetchUserList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize
    }

    if (searchForm.username) params.username = searchForm.username
    if (searchForm.role) params.role = searchForm.role

    const response = await UsersAPI.getUserList(params)
    const { users, pagination: paginationData } = response.data

    userList.value = users.map(user => ({
      ...user,
      createTime: formatDateTime(user.createTime),
      lastLogin: formatDateTime(user.updateTime || user.createTime)
    }))
    
    pagination.total = paginationData.total
    pagination.currentPage = paginationData.currentPage
    pagination.pageSize = paginationData.pageSize
  } catch (error) {
    console.error('获取用户列表失败:', error)
    ElMessage.error('获取用户列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索用户
const searchUsers = () => {
  pagination.currentPage = 1
  fetchUserList()
}

// 重置搜索
const resetSearch = () => {
  searchForm.username = ''
  searchForm.role = ''
  searchUsers()
}

// 处理分页大小变化
const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  fetchUserList()
}

// 处理分页变化
const handlePageChange = (page) => {
  pagination.currentPage = page
  fetchUserList()
}

// 修改用户信息
const editUser = (user) => {
  // 填充编辑表单
  Object.assign(editForm, {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    bio: user.bio || ''
  })
  editDialogVisible.value = true
}

// 保存编辑
const saveEdit = async () => {
  if (!editFormRef.value) return
  
  try {
    await editFormRef.value.validate()
    editLoading.value = true
    
    // 调用API更新用户信息
    await UsersAPI.updateUser(editForm.id, {
      username: editForm.username,
      email: editForm.email,
      role: editForm.role,
      bio: editForm.bio
    })
    
    ElMessage.success('用户信息更新成功')
    editDialogVisible.value = false
    fetchUserList() // 刷新列表
  } catch (error) {
    if (error !== 'cancel') {
      console.error('更新用户信息失败:', error)
      ElMessage.error('更新失败')
    }
  } finally {
    editLoading.value = false
  }
}

// 删除用户
const deleteUser = async (userId) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除该用户吗？此操作不可恢复',
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'error'
      }
    )

    await UsersAPI.deleteUser(userId)
    ElMessage.success('删除成功')
    fetchUserList() // 刷新列表
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除用户失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 页面加载时获取用户列表
onMounted(() => {
  fetchUserList()
})
</script>

<style scoped>
.user-management-container {
  padding: 20px;
  background: linear-gradient(135deg, #f0f9f0 0%, #e6f3ff 100%);
  min-height: 100vh;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .user-management-container {
    padding: 16px;
  }
}

/* 用户单元格样式 */
.user-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  flex-shrink: 0;
  border: 2px solid #22c55e;
}

.username {
  font-weight: 500;
  color: #1f2937;
}

/* 表格行悬停效果 */
:deep(.el-table__row:hover) {
  background-color: #f0f9f0 !important;
}

/* 对话框样式优化 */
:deep(.el-dialog) {
  border-radius: 12px;
  border: 2px solid #e8f5e8;
}

:deep(.el-dialog__header) {
  border-bottom: 1px solid #e8f5e8;
  padding: 20px;
  margin: 0;
  background: linear-gradient(135deg, #f8fff8 0%, #f0f9ff 100%);
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-dialog__footer) {
  border-top: 1px solid #e8f5e8;
  padding: 20px;
  margin: 0;
}

/* 按钮样式优化 */
:deep(.el-button--primary) {
  background: linear-gradient(135deg, #22c55e 0%, #3b82f6 100%);
  border: none;
  border-radius: 6px;
}

:deep(.el-button--primary:hover) {
  background: linear-gradient(135deg, #16a34a 0%, #2563eb 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(34, 197, 94, 0.3);
}

/* 标签样式优化 */
:deep(.el-tag) {
  border-radius: 6px;
  font-weight: 500;
}

:deep(.el-tag--primary) {
  background: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%);
  border-color: #3b82f6;
  color: white;
}

:deep(.el-tag--danger) {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  border-color: #ef4444;
  color: white;
}

:deep(.el-tag--success) {
  background: linear-gradient(135deg, #22c55e 0%, #4ade80 100%);
  border-color: #22c55e;
  color: white;
}

:deep(.el-tag--warning) {
  background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
  border-color: #f59e0b;
  color: white;
}
</style>