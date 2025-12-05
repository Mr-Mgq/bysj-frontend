<template>
  <div class="auth-container">
    <div class="auth-layout">
      <!-- 左侧图片区域 -->
      <div class="auth-image-section">
        <div class="image-content">
          <div class="image-placeholder">
            <el-icon class="food-icon"><Food /></el-icon>
            <h3>高校食品安全科普系统</h3>
            <p>保障校园食品安全，共建健康学习环境</p>
          </div>
        </div>
      </div>

      <!-- 右侧表单区域 -->
      <div class="auth-form-section">
        <div class="form-container">
          <div class="form-header">
            <h2>创建新账号</h2>
            <p>加入我们的食品安全科普社区</p>
          </div>

          <el-form ref="formRef" :model="registerForm" :rules="rules" label-position="top" class="auth-form">
            <!-- 头像上传区域 -->
            <!-- <div class="avatar-section">
              <div class="avatar-upload-container">
                <div class="avatar-label">设置头像</div>
                <el-upload
                  class="avatar-uploader"
                  action="#"
                  :show-file-list="false"
                  :before-upload="beforeAvatarUpload"
                  :http-request="handleAvatarUpload"
                >
                  <div class="avatar-preview">
                    <el-avatar v-if="registerForm.avatar" :size="100" :src="registerForm.avatar" />
                    <div v-else class="avatar-upload-placeholder">
                      <el-icon class="upload-icon"><Plus /></el-icon>
                      <span class="upload-text">点击上传头像</span>
                    </div>
                  </div>
                </el-upload>
                <div class="upload-tip">支持 JPG、PNG 格式，大小不超过 5MB</div>
              </div>
            </div> -->
          
            <el-form-item label="用户名" prop="username">
              <el-input v-model="registerForm.username" placeholder="请输入用户名" size="large">
                <template #prefix>
                  <el-icon>
                    <User />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item label="邮箱" prop="email">
              <el-input v-model="registerForm.email" placeholder="请输入邮箱" size="large">
                <template #prefix>
                  <el-icon>
                    <Message />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item label="密码" prop="password">
              <el-input v-model="registerForm.password" type="password" placeholder="请输入密码" show-password size="large">
                <template #prefix>
                  <el-icon>
                    <Lock />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input v-model="registerForm.confirmPassword" type="password" placeholder="请再次输入密码" show-password size="large">
                <template #prefix>
                  <el-icon>
                    <Lock />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="agreement">
              <el-checkbox v-model="registerForm.agreement">
                我已阅读并同意<el-button text>用户协议</el-button>和<el-button text>隐私政策</el-button>
              </el-checkbox>
            </el-form-item>

            <el-button type="primary" :loading="loading" class="auth-button" size="large" @click="handleRegister">
              注册账号
            </el-button>

            <div class="auth-link">
              <span>已有账号？</span>
              <el-button text @click="goToLogin">立即登录</el-button>
            </div>
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Message, Food } from '@element-plus/icons-vue'

import AuthAPI from '@/api/auth'
import UsersAPI from '@/api/users'

const router = useRouter()

// 表单数据
const registerForm = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  agreement: false
})

// 表单验证规则
const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度应为3-20个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度应为6-20个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  agreement: [
    {
      validator: (rule, value, callback) => {
        if (!value) {
          callback(new Error('请阅读并同意用户协议'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
}

const formRef = ref(null)
const loading = ref(false)



// 注册处理
const handleRegister = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true

      try {
        // 调用后端API进行注册
        await AuthAPI.register({
          username: registerForm.username,
          password: registerForm.password,
          email: registerForm.email
        });

        ElMessage.success('注册成功，请登录')
        router.push('/login')
      } catch (error) {
        console.error('注册错误:', error);
        const errorData = error.response?.data;

        if (errorData?.error?.includes('Duplicate entry') && errorData?.error?.includes('users.email')) {
          ElMessage.error('该邮箱已被注册，请使用其他邮箱或直接登录')
        } else if (errorData?.error?.includes('Duplicate entry') && errorData?.error?.includes('users.username')) {
          ElMessage.error('该用户名已被使用，请选择其他用户名')
        } else {
          ElMessage.error(errorData?.message || '注册失败，请稍后重试')
        }
      } finally {
        loading.value = false
      }
    }
  })
}

// 跳转到登录页面
const goToLogin = () => {
  router.push('/login')
}
</script>

<style scoped>
.auth-container {
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.auth-layout {
  display: flex;
  height: 100%;
  max-width: 1200px;
  margin: 0 auto;
  box-shadow: 0 0 40px rgba(0, 0, 0, 0.1);
}

.auth-image-section {
  flex: 1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  padding: 40px;
}

.image-content {
  text-align: center;
  max-width: 400px;
}

.image-placeholder {
  padding: 40px;
}

.food-icon {
  font-size: 80px;
  margin-bottom: 20px;
  color: rgba(255, 255, 255, 0.9);
}

.image-placeholder h3 {
  font-size: 28px;
  margin-bottom: 15px;
  font-weight: 600;
}

.image-placeholder p {
  font-size: 16px;
  opacity: 0.9;
  line-height: 1.6;
}

.auth-form-section {
  flex: 1;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.form-container {
  width: 100%;
  max-width: 400px;
}

.form-header {
  text-align: center;
  margin-bottom: 40px;
}

.form-header h2 {
  font-size: 28px;
  color: #303133;
  margin-bottom: 10px;
  font-weight: 600;
}

.form-header p {
  color: #909399;
  font-size: 14px;
  margin: 0;
}

.auth-form {
  width: 100%;
}



.auth-button {
  width: 100%;
  height: 48px;
  margin: 20px 0;
  font-size: 16px;
  font-weight: 500;
}

.auth-link {
  text-align: center;
  font-size: 14px;
  color: #606266;
  margin-top: 20px;
}

.auth-link span {
  margin-right: 8px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .auth-layout {
    flex-direction: column;
  }
  
  .auth-image-section {
    padding: 20px;
    min-height: 200px;
  }
  
  .auth-form-section {
    padding: 20px;
  }
}

/* 表单样式优化 */
:deep(.el-form-item__label) {
  font-weight: 500;
  color: #303133;
  margin-bottom: 8px;
}

:deep(.el-input__wrapper) {
  border-radius: 8px;
}

:deep(.el-button--text) {
  color: #409eff;
}

:deep(.el-checkbox) {
  margin-right: 0;
}
</style>