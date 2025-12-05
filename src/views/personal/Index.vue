<template>
  <div class="personal-container">
    <div class="page-header">
      <h1>个人中心</h1>
      <p>管理您的学习记录、答题记录和食品保质期提醒</p>
    </div>

    <!-- 用户信息卡片 -->
    <el-card class="user-info-card">
      <div class="user-info-header">
        <h2>基本信息</h2>
        <!-- <el-button type="primary" @click="openEditDialog" :icon="Edit">编辑信息</el-button> -->
      </div>
      <div class="user-info">
        <el-avatar :size="80" :src="userInfo.avatar || 'https://via.placeholder.com/80'" />
        <div class="user-details">
          <h2>{{ userInfo.username || '用户' }}</h2>
          <p>{{ userInfo.email || '未设置邮箱' }}</p>
          <p>角色：{{ userInfo.role === 'admin' ? '管理员' : '普通用户' }}</p>
          <p>注册时间：{{ userInfo.createTime }}</p>
        </div>
      </div>
    </el-card>

    <!-- 内容标签页 -->
    <el-tabs v-model="activeTab" class="content-tabs">
      <!-- 基本信息标签页 -->
      <el-tab-pane label="基本信息" name="profile">
        <div class="profile-section">
          <el-card class="profile-card">
            <template #header>
              <div class="card-header">
                <span>个人信息</span>
                <el-button type="primary" @click="openEditDialog" :icon="Edit" size="small">编辑信息</el-button>
              </div>
            </template>
            
            <div class="profile-content">
              <div class="profile-item">
                <label>用户名：</label>
                <span>{{ userInfo.username || '未设置' }}</span>
              </div>
              <div class="profile-item">
                <label>邮箱：</label>
                <span>{{ userInfo.email || '未设置' }}</span>
              </div>
              <div class="profile-item">
                <label>角色：</label>
                <span>{{ userInfo.role === 'admin' ? '管理员' : '普通用户' }}</span>
              </div>
              <div class="profile-item">
                <label>注册时间：</label>
                <span>{{ userInfo.createTime }}</span>
              </div>
              <div class="profile-item">
                <label>个人简介：</label>
                <span>{{ userInfo.bio || '暂无简介' }}</span>
              </div>
            </div>
          </el-card>
        </div>
      </el-tab-pane>

      <!-- 学习记录标签页 -->
      <el-tab-pane label="学习记录" name="learning">
        <el-empty v-if="learningRecords.length === 0" description="暂无学习记录" />

        <el-card v-for="record in learningRecords" :key="record.id" class="record-card">
          <div class="learning-record">
            <div class="record-info">
              <div class="record-type">
                <el-tag :type="record.type === 'video' ? 'primary' : 'success'">
                  {{ record.type === 'video' ? '视频' : '文章' }}
                </el-tag>
              </div>
              <h3 class="record-title">{{ record.title }}</h3>
              <div class="record-meta">
                <span>进度：{{ record.progress }}%</span>
                <span>{{ record.type === 'video' ? '时长：' + record.duration : '阅读时间：' + record.readTime }}</span>
                <span>最后学习：{{ record.lastViewTime }}</span>
              </div>
            </div>
            <div class="record-actions">
              <el-progress :percentage="record.progress" :status="record.completed ? 'success' : ''" />
              <el-button type="primary" @click="continueLearning(record)">
                {{ record.completed ? '重新学习' : '继续学习' }}
              </el-button>
            </div>
          </div>
        </el-card>
      </el-tab-pane>

      <!-- 答题记录标签页 -->
      <el-tab-pane label="答题记录" name="quiz">
        <div class="quiz-header">
          <h3>答题记录</h3>
          <div class="quiz-stats">
            <el-statistic title="总答题次数" :value="quizStats.totalAttempts || 0" />
            <el-statistic title="平均得分" :value="quizStats.averageScore || 0" :precision="1" suffix="分" />
            <el-statistic title="通过率" :value="quizStats.passRate || 0" :precision="1" suffix="%" />
          </div>
        </div>

        <el-empty v-if="quizRecords.length === 0" description="暂无答题记录" />

        <div v-else class="quiz-records-list">
          <el-card v-for="record in quizRecords" :key="record.id" class="record-card">
            <div class="quiz-record">
              <div class="record-info">
                <h3 class="record-title">{{ record.title || '未知测试' }}</h3>
                <div class="record-meta">
                  <span>得分：{{ record.user_score || 0 }}分</span>
                  <span>正确题数：{{ record.correctCount || 0 }}/{{ record.totalQuestions || 0 }}</span>
                  <span>用时：{{ formatTime(record.time_spent) }}</span>
                  <span>完成时间：{{ formatDateTime(record.created_at) }}</span>
                  <el-tag :type="record.pass_status ? 'success' : 'danger'" size="small">
                    {{ record.pass_status ? '通过' : '未通过' }}
                  </el-tag>
                </div>
              </div>
              <div class="record-actions">
                <el-progress type="dashboard" :percentage="record.user_score || 0"
                  :color="(record.user_score || 0) >= 90 ? '#67C23A' : (record.user_score || 0) >= 60 ? '#E6A23C' : '#F56C6C'" />
                <el-button type="primary" @click="viewQuizDetail(record)">查看详情</el-button>
              </div>
            </div>
          </el-card>

          <!-- 分页 -->
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="quizPagination.currentPage"
              v-model:page-size="quizPagination.pageSize"
              :page-sizes="[5, 10, 20]"
              :total="quizPagination.total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleQuizSizeChange"
              @current-change="handleQuizPageChange" />
          </div>
        </div>
      </el-tab-pane>

      <!-- 食品保质期标签页 -->
      <el-tab-pane label="食品保质期" name="food">
        <div class="food-header">
          <h3>食品保质期记录</h3>
          <el-button type="primary" @click="openNewFoodDialog">
            <el-icon>
              <Plus />
            </el-icon>添加食品
          </el-button>
        </div>

        <el-empty v-if="foodRecords.length === 0" description="暂无食品记录" />

        <el-table v-else :data="foodRecords" style="width: 100%" border>
          <el-table-column prop="name" label="食品名称" />
          <el-table-column prop="openedAt" label="开封日期" />
          <el-table-column prop="expiryDate" label="过期日期" />
          <el-table-column prop="remindDate" label="提醒日期" />
          <el-table-column label="状态">
            <template #default="scope">
              <el-tag :type="getFoodStatusType(scope.row.status)">
                {{ getFoodStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="notes" label="备注" />
          <el-table-column label="操作" width="120">
            <template #default="scope">
              <el-button type="danger" size="small" @click="deleteFoodRecord(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>

    <!-- 新增食品对话框 -->
    <el-dialog v-model="newFoodDialogVisible" title="添加食品记录" width="500px">
      <el-form ref="newFoodFormRef" :model="newFoodForm" :rules="newFoodRules" label-position="top">
        <el-form-item label="食品名称" prop="name">
          <el-input v-model="newFoodForm.name" placeholder="请输入食品名称" />
        </el-form-item>

        <el-form-item label="开封日期" prop="openedAt">
          <el-date-picker v-model="newFoodForm.openedAt" type="date" placeholder="选择开封日期" style="width: 100%" />
        </el-form-item>

        <el-form-item label="过期日期" prop="expiryDate">
          <el-date-picker v-model="newFoodForm.expiryDate" type="date" placeholder="选择过期日期" style="width: 100%" />
        </el-form-item>

        <el-form-item label="提前提醒天数" prop="remindDays">
          <el-input-number v-model="newFoodForm.remindDays" :min="1" :max="30" style="width: 100%" />
        </el-form-item>

        <el-form-item label="备注" prop="notes">
          <el-input v-model="newFoodForm.notes" type="textarea" :rows="3" placeholder="请输入备注信息（可选）" />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="newFoodDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitNewFood">添加</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 编辑用户信息对话框 -->
    <el-dialog v-model="editDialogVisible" title="编辑基本信息" width="500px">
      <el-form ref="editFormRef" :model="editForm" :rules="editRules" label-position="top">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="editForm.username" placeholder="请输入用户名" />
        </el-form-item>

        <el-form-item label="邮箱" prop="email">
          <el-input v-model="editForm.email" placeholder="请输入邮箱地址" />
        </el-form-item>

        <el-form-item label="头像" prop="avatar">
          <el-upload
            class="avatar-uploader"
            action="#"
            :show-file-list="false"
            :before-upload="beforeAvatarUpload"
            :http-request="handleAvatarUpload"
          >
            <el-avatar v-if="editForm.avatar" :size="100" :src="editForm.avatar" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
          <div class="upload-tip">支持 JPG、PNG 格式，大小不超过 5MB</div>
        </el-form-item>

        <el-form-item label="个人简介" prop="bio">
          <el-input v-model="editForm.bio" type="textarea" :rows="3" placeholder="请输入个人简介（可选）" />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitEditInfo">保存修改</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Plus } from '@element-plus/icons-vue'
import UsersAPI from '@/api/users'

const router = useRouter()

// 用户信息
const userInfo = ref({})
const isLoggedIn = ref(!!localStorage.getItem('token'))
const loading = ref(false)

// 时间格式化函数
const formatDateTime = (dateTimeString) => {
  if (!dateTimeString) return '未知'
  
  try {
    const date = new Date(dateTimeString)
    // 转换为本地时间并格式化为中文格式
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).replace(/\//g, '-')
  } catch (error) {
    console.error('时间格式化错误:', error)
    return dateTimeString
  }
}

// 初始化用户信息
const initUserInfo = async () => {
  if (!isLoggedIn.value) {
    // 清除用户相关数据
    localStorage.removeItem('userInfo')
    localStorage.removeItem('token')
    localStorage.removeItem('userRole')
    localStorage.removeItem('isGuest')
    userInfo.value = {}
    return
  }

  try {
    loading.value = true
    const response = await UsersAPI.getProfile()
    userInfo.value = response.data
    // 格式化时间字段
    if (userInfo.value.createTime) {
      userInfo.value.createTime = formatDateTime(userInfo.value.createTime)
    }
    if (userInfo.value.updateTime) {
      userInfo.value.updateTime = formatDateTime(userInfo.value.updateTime)
    }
    // 同时更新localStorage中的用户信息
    localStorage.setItem('userInfo', JSON.stringify(response.data))
  } catch (error) {
    console.error('获取用户信息失败:', error)
    ElMessage.error('获取用户信息失败')
  } finally {
    loading.value = false
  }
}

// 当前激活的标签页
const activeTab = ref('profile')

// 学习记录
const learningRecords = ref([])

// 答题记录
const quizRecords = ref([])
const quizStats = ref({})
const quizPagination = ref({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 食品记录
const foodRecords = ref([])

// 新增食品对话框
const newFoodDialogVisible = ref(false)
const newFoodForm = reactive({
  name: '',
  openedAt: '',
  expiryDate: '',
  remindDays: 7,
  notes: ''
})
const newFoodRules = {
  name: [
    { required: true, message: '请输入食品名称', trigger: 'blur' }
  ],
  openedAt: [
    { required: true, message: '请选择开封日期', trigger: 'change' }
  ],
  expiryDate: [
    { required: true, message: '请选择过期日期', trigger: 'change' }
  ]
}
const newFoodFormRef = ref(null)

// 编辑用户信息对话框
const editDialogVisible = ref(false)
const editForm = reactive({
  username: '',
  email: '',
  avatar: '',
  bio: ''
})
const editRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度应为3-20个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ]
}
const editFormRef = ref(null)

// 模拟获取学习记录
const fetchLearningRecords = () => {
  // 实际项目中应该从API获取数据
  learningRecords.value = [
    {
      id: 1,
      type: 'video',
      title: '食品安全基础知识',
      progress: 100,
      duration: '15:30',
      lastViewTime: '2025-09-25 14:30',
      completed: true
    },
    {
      id: 2,
      type: 'video',
      title: '食品添加剂安全使用指南',
      progress: 75,
      duration: '12:45',
      lastViewTime: '2025-09-24 10:15',
      completed: false
    },
    {
      id: 3,
      type: 'article',
      title: '如何识别食品标签中的隐藏信息',
      progress: 100,
      readTime: '5分钟',
      lastViewTime: '2025-09-23 16:45',
      completed: true
    },
    {
      id: 4,
      type: 'article',
      title: '校园食品安全指南',
      progress: 60,
      readTime: '8分钟',
      lastViewTime: '2025-09-22 09:30',
      completed: false
    }
  ]
}

// 获取用户答题记录
const fetchQuizRecords = async () => {
  try {
    const userId = userInfo.value.id
    if (!userId) return

    const response = await LearningAPI.getUserQuizRecords(userId, {
      page: quizPagination.value.currentPage,
      pageSize: quizPagination.value.pageSize
    })
    
    quizRecords.value = response.data.records || []
    quizPagination.value.total = response.data.total || 0
    
    // 获取答题统计
    const statsResponse = await LearningAPI.getUserQuizStats(userId)
    quizStats.value = statsResponse.data || {}
  } catch (error) {
    console.error('获取答题记录失败:', error)
    ElMessage.error('获取答题记录失败')
    quizRecords.value = []
  }
}

// 处理答题记录分页大小变化
const handleQuizSizeChange = (size) => {
  quizPagination.value.pageSize = size
  quizPagination.value.currentPage = 1
  fetchQuizRecords()
}

// 处理答题记录页码变化
const handleQuizPageChange = (page) => {
  quizPagination.value.currentPage = page
  fetchQuizRecords()
}

// 模拟获取食品记录
const fetchFoodRecords = () => {
  // 实际项目中应该从API获取数据
  foodRecords.value = [
    {
      id: 1,
      name: '牛奶',
      openedAt: '2025-09-20',
      expiryDate: '2025-09-27',
      remindDate: '2025-09-25',
      status: 'warning', // normal, warning, expired
      notes: '冷藏保存'
    },
    {
      id: 2,
      name: '面包',
      openedAt: '2025-09-22',
      expiryDate: '2025-09-25',
      remindDate: '2025-09-24',
      status: 'expired',
      notes: '室温保存'
    },
    {
      id: 3,
      name: '酸奶',
      openedAt: '2025-09-24',
      expiryDate: '2025-10-01',
      remindDate: '2025-09-29',
      status: 'normal',
      notes: '冷藏保存'
    },
    {
      id: 4,
      name: '火腿肠',
      openedAt: '2025-09-23',
      expiryDate: '2025-09-30',
      remindDate: '2025-09-28',
      status: 'normal',
      notes: '冷藏保存，开封后尽快食用'
    }
  ]
}

// 打开新增食品对话框
const openNewFoodDialog = () => {
  newFoodDialogVisible.value = true
}

// 提交新增食品
const submitNewFood = () => {
  if (!newFoodFormRef.value) return

  newFoodFormRef.value.validate((valid) => {
    if (valid) {
      // 实际项目中应该调用API提交食品记录
      // 这里模拟提交成功
      setTimeout(() => {
        ElMessage.success('添加食品记录成功')
        newFoodDialogVisible.value = false

        // 计算提醒日期
        const expiryDate = new Date(newFoodForm.expiryDate)
        const remindDate = new Date(expiryDate)
        remindDate.setDate(expiryDate.getDate() - newFoodForm.remindDays)

        // 添加新记录
        foodRecords.value.unshift({
          id: Date.now(),
          name: newFoodForm.name,
          openedAt: newFoodForm.openedAt,
          expiryDate: newFoodForm.expiryDate,
          remindDate: remindDate.toISOString().split('T')[0],
          status: 'normal',
          notes: newFoodForm.notes
        })

        // 重置表单
        newFoodForm.name = ''
        newFoodForm.openedAt = ''
        newFoodForm.expiryDate = ''
        newFoodForm.remindDays = 7
        newFoodForm.notes = ''
      }, 1000)
    }
  })
}

// 删除食品记录
const deleteFoodRecord = (record) => {
  ElMessageBox.confirm(`确定要删除"${record.name}"的记录吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 实际项目中应该调用API删除记录
    foodRecords.value = foodRecords.value.filter(item => item.id !== record.id)
    ElMessage.success('删除成功')
  }).catch(() => { })
}

// 获取食品状态标签类型
const getFoodStatusType = (status) => {
  if (status === 'normal') return 'success'
  if (status === 'warning') return 'warning'
  if (status === 'expired') return 'danger'
  return 'info'
}

// 获取食品状态文本
const getFoodStatusText = (status) => {
  if (status === 'normal') return '正常'
  if (status === 'warning') return '即将过期'
  if (status === 'expired') return '已过期'
  return '未知'
}

// 页面加载时获取数据
onMounted(() => {
  // 检查登录状态
  if (!isLoggedIn.value) {
    ElMessageBox.alert('请先登录以访问个人中心', '提示', {
      confirmButtonText: '前往登录',
      callback: () => {
        router.push('/login')
      }
    })
    return
  }

  // 初始化用户信息
  initUserInfo()
  fetchLearningRecords()
  fetchQuizRecords()
  fetchFoodRecords()
})

// 继续学习
const continueLearning = (record) => {
  if (record.type === 'video') {
    router.push(`/learning/video/${record.id}`)
  } else if (record.type === 'article') {
    router.push(`/learning/article/${record.id}`)
  }
}

// 查看答题详情
const viewQuizDetail = (record) => {
  router.push(`/learning/quiz/result/${record.id}`)
}

// 打开编辑对话框
const openEditDialog = () => {
  // 填充当前用户信息到表单
  editForm.username = userInfo.value.username || ''
  editForm.email = userInfo.value.email || ''
  editForm.avatar = userInfo.value.avatar || ''
  editForm.bio = userInfo.value.bio || ''
  editDialogVisible.value = true
}

// 头像上传前的验证
const beforeAvatarUpload = (file) => {
  const isJPGOrPNG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isJPGOrPNG) {
    ElMessage.error('头像图片只能是 JPG 或 PNG 格式!')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('头像图片大小不能超过 5MB!')
    return false
  }
  return true
}

// 处理头像上传
const handleAvatarUpload = async (options) => {
  const { file } = options
  try {
    // 调用API上传头像
    const response = await UsersAPI.uploadAvatar(file)
    editForm.avatar = response.data.avatar
    ElMessage.success('头像上传成功')
  } catch (error) {
    console.error('头像上传失败:', error)
    ElMessage.error('头像上传失败')
  }
}

// 提交编辑信息
const submitEditInfo = async () => {
  if (!editFormRef.value) return

  editFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 调用API更新用户信息
        const response = await UsersAPI.updateProfile({
          username: editForm.username,
          email: editForm.email,
          bio: editForm.bio
        })
        
        // 更新本地用户信息
        userInfo.value = response.data.user
        localStorage.setItem('userInfo', JSON.stringify(response.data.user))
        
        // 触发全局事件，通知其他组件用户信息已更新
        window.dispatchEvent(new CustomEvent('userInfoUpdated', {
          detail: { userInfo: userInfo.value }
        }))
        
        ElMessage.success('基本信息更新成功')
        editDialogVisible.value = false
      } catch (error) {
        console.error('更新用户信息失败:', error)
        ElMessage.error('更新用户信息失败')
      }
    }
  })
}
</script>

<style scoped>
.personal-container {
  padding: 20px;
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

.user-info-card {
  margin-bottom: 30px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-details h2 {
  font-size: 20px;
  color: #303133;
  margin: 0 0 5px;
}

.user-details p {
  font-size: 14px;
  color: #606266;
  margin: 0;
}

.content-tabs {
  margin-top: 20px;
}

.record-card {
  margin-bottom: 15px;
}

.learning-record,
.quiz-record {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.record-info {
  flex: 1;
}

.record-title {
  font-size: 16px;
  color: #303133;
  margin: 10px 0;
}

.record-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  font-size: 12px;
  color: #909399;
}

.record-actions {
  width: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.food-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.food-header h3 {
  font-size: 18px;
  color: #303133;
  margin: 0;
}

/* 答题记录样式 */
.quiz-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.quiz-header h3 {
  font-size: 18px;
  color: #303133;
  margin: 0;
}

.quiz-stats {
  display: flex;
  gap: 20px;
}

.quiz-stats .el-statistic {
  text-align: center;
}

.quiz-records-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.quiz-record {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.record-info {
  flex: 1;
}

.record-title {
  font-size: 16px;
  color: #303133;
  margin: 10px 0;
}

.record-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  font-size: 12px;
  color: #909399;
}

.record-actions {
  width: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

/* 用户信息卡片样式 */
.user-info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #EBEEF5;
}

.user-info-header h2 {
  font-size: 20px;
  color: #303133;
  margin: 0;
}

.user-details p {
  margin: 5px 0;
  font-size: 14px;
  color: #606266;
}

/* 头像预览样式 */
.avatar-preview {
  margin-top: 10px;
  text-align: center;
}

.avatar-preview p {
  margin-bottom: 8px;
  font-size: 12px;
  color: #909399;
}

/* 个人信息样式 */
.profile-section {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.profile-content {
  padding: 10px 0;
}

.profile-item {
  display: flex;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.profile-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.profile-item label {
  font-weight: 600;
  color: #303133;
  min-width: 100px;
  margin-right: 15px;
}

.profile-item span {
  color: #606266;
  flex: 1;
}

/* 头像上传样式 */
.avatar-uploader {
  text-align: center;
}

.avatar-uploader .el-avatar {
  cursor: pointer;
  border: 2px dashed #dcdfe6;
  border-radius: 6px;
  transition: border-color 0.3s;
}

.avatar-uploader .el-avatar:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  line-height: 100px;
  text-align: center;
  border: 2px dashed #dcdfe6;
  border-radius: 6px;
  cursor: pointer;
  transition: border-color 0.3s;
}

.avatar-uploader-icon:hover {
  border-color: #409eff;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 10px;
  text-align: center;
}
</style>