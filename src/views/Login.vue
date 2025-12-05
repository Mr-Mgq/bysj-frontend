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
            <h2>登录您的账号</h2>
            <p>欢迎回到食品安全科普社区</p>
          </div>

          <el-form ref="formRef" :model="loginForm" :rules="rules" label-position="top" class="auth-form">
            <!-- 用户名 -->
            <el-form-item label="用户名" prop="username">
              <el-input 
                v-model="loginForm.username" 
                placeholder="请输入用户名（仅支持英文、数字、下划线）" 
                size="large"
              >
                <template #prefix>
                  <el-icon>
                    <User />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>

            <!-- 密码 -->
            <el-form-item label="密码" prop="password">
              <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" show-password size="large">
                <template #prefix>
                  <el-icon>
                    <Lock />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>

            <!-- 记住我 / 忘记密码 -->
            <div class="form-actions">
              <el-checkbox v-model="loginForm.remember">记住我</el-checkbox>
              <el-button text @click="handleForgotPassword">忘记密码？</el-button>
            </div>

            <!-- 登录按钮 -->
            <el-button type="primary" :loading="loading" class="auth-button" size="large" @click="handleLogin">
              登录
            </el-button>

            <!-- 注册 -->
            <div class="auth-link">
              <span>还没有账号？</span>
              <el-button text @click="goToRegister">立即注册</el-button>
            </div>

            <!-- 游客访问 -->
            <div class="guest-access">
              <el-divider>或</el-divider>
              <el-button plain @click="handleGuestAccess">游客访问</el-button>
            </div>
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue"
import { useRouter, useRoute } from "vue-router"
import { ElMessage } from "element-plus"
import { User, Lock, Food } from "@element-plus/icons-vue"

import AuthAPI from "@/api/auth"

const router = useRouter()
const route = useRoute()

// 表单数据
const loginForm = reactive({
  username: "",
  password: "",
  remember: false
})

// 自定义验证规则 - 只允许英文字符
const validateEnglish = (rule, value, callback) => {
  if (value && !/^[a-zA-Z0-9_]+$/.test(value)) {
    callback(new Error("用户名只能包含英文字母、数字和下划线"))
  } else {
    callback()
  }
}

// 表单验证规则
const rules = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" },
    { min: 3, max: 20, message: "用户名长度应为3-20个字符", trigger: "blur" },
    { validator: validateEnglish, trigger: "blur" }
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 6, max: 20, message: "密码长度应为6-20个字符", trigger: "blur" }
  ]
}

const formRef = ref(null)
const loading = ref(false)

// 页面加载时，如果本地有记住的用户名，则自动填充
onMounted(() => {
  const rememberedUsername = localStorage.getItem("rememberUsername")
  if (rememberedUsername) {
    loginForm.username = rememberedUsername
    loginForm.remember = true
  }
})

// 登录处理
const handleLogin = async () => {
  if (!formRef.value) return

  const valid = await formRef.value.validate()
  if (!valid) return

  loading.value = true
  try {
    // 调用后端登录接口
    const res = await AuthAPI.login({
      username: loginForm.username,
      password: loginForm.password
    })

    const { token, user } = res.data

    console.log(res.data.user)

    // 保存 token 和用户信息
    localStorage.setItem("token", token)
    localStorage.setItem("userInfo", JSON.stringify(user))
    // 保存用户ID和角色
    if (user.id) {
      localStorage.setItem("userId", user.id)
    }
    if (user.role) {
      localStorage.setItem("userRole", user.role)
    }

    // 如果勾选了记住我，则保存用户名
    if (loginForm.remember) {
      localStorage.setItem("rememberUsername", loginForm.username)
    } else {
      localStorage.removeItem("rememberUsername")
    }

    ElMessage.success("登录成功")

    // 跳转
    router.push(route.query.redirect || "/")
  } catch (error) {
    ElMessage.error(error.response?.data?.message || "登录失败，请检查用户名和密码")
  } finally {
    loading.value = false
  }
}

// 跳转到注册页面
const goToRegister = () => {
  router.push("/register")
}

// 忘记密码
const handleForgotPassword = () => {
  ElMessage.info("请联系管理员重置密码")
}

// 游客访问处理
const handleGuestAccess = () => {
  localStorage.setItem("isGuest", "true")
  router.push("/")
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

.form-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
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

.guest-access {
  margin-top: 20px;
  text-align: center;
}

.guest-access .el-divider {
  margin: 20px 0;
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
