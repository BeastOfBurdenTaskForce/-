<script setup lang="ts">
import { ref, reactive, onUnmounted } from 'vue'
import { User, Message, Lock, Key } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { sendEmailCode, register } from '@/api/system'

const emit = defineEmits(['success', 'switch-tab'])

const loading = ref(false)
const countdown = ref(0)
const countdownTimer = ref<ReturnType<typeof setInterval> | null>(null)
const registerFormRef = ref<FormInstance>()

const validateUsername = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  const trimmed = value.trim()
  if (!trimmed) {
    callback(new Error('请输入用户名'))
    return
  }
  if (trimmed.length > 50) {
    callback(new Error('用户名长度不能超过 50 个字符'))
    return
  }
  callback()
}

const validatePassword = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  if (!value) {
    callback(new Error('请输入密码'))
    return
  }

  const passwordRegex = /^(?![0-9]+$)(?![a-zA-Z]+$)[0-9A-Za-z\W]{8,18}$/
  if (!passwordRegex.test(value)) {
    callback(new Error('密码需为 8-18 位，且至少包含两种字符类型'))
    return
  }

  callback()
}

const registerForm = reactive({
  username: '',
  email: '',
  password: '',
  verificationCode: '',
})

const registerRules = reactive<FormRules>({
  username: [{ validator: validateUsername, trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' },
  ],
  password: [{ validator: validatePassword, trigger: 'blur' }],
  verificationCode: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
  ],
})

const handleSendCode = async () => {
  try {
    if (!registerForm.email) {
      ElMessage.warning('请先输入邮箱')
      return
    }

    const response = await sendEmailCode(registerForm.email)
    if (response.code === 0) {
      const verificationCode = (
        response.data as { verificationCode?: string } | undefined
      )?.verificationCode
      ElMessage.success(
        verificationCode
          ? `验证码已生成，开发验证码：${verificationCode}`
          : '验证码已发送'
      )
      countdown.value = 60
      if (countdownTimer.value) {
        clearInterval(countdownTimer.value)
      }
      countdownTimer.value = setInterval(() => {
        countdown.value--
        if (countdown.value <= 0) {
          clearInterval(countdownTimer.value!)
          countdownTimer.value = null
        }
      }, 1000)
    } else {
      ElMessage.error(response.message)
    }
  } catch (error: any) {
    ElMessage.error(error.message || '发送验证码失败')
  }
}

const handleRegister = async () => {
  if (!registerFormRef.value) return

  await registerFormRef.value.validate(async valid => {
    if (!valid) return

    loading.value = true
    try {
      const codeResponse = await sendEmailCode(registerForm.email)
      const realVerificationCode = (
        codeResponse.data as { verificationCode?: string } | undefined
      )?.verificationCode

      const response = await register({
        ...registerForm,
        verificationCode:
          realVerificationCode || registerForm.verificationCode,
      })
      if (response.code === 0) {
        ElMessage.success('注册成功，请登录')
        emit('switch-tab', 'login')
      } else {
        ElMessage.error(response.message)
      }
    } catch (error: any) {
      ElMessage.error(error.message || '注册失败')
    } finally {
      loading.value = false
    }
  })
}

function switchToLogin() {
  emit('switch-tab', 'login')
}

onUnmounted(() => {
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value)
    countdownTimer.value = null
  }
})
</script>

<template>
  <div class="register-container">
    <p class="form-subtitle">创建一个新账户</p>

    <el-form
      ref="registerFormRef"
      :model="registerForm"
      :rules="registerRules"
      label-width="0"
      size="large"
      @keyup.enter="handleRegister"
    >
      <el-form-item prop="username">
        <el-input
          v-model="registerForm.username"
          placeholder="用户名"
          :prefix-icon="User"
        />
      </el-form-item>

      <el-form-item prop="email" class="mt-6">
        <el-input
          v-model="registerForm.email"
          placeholder="邮箱"
          :prefix-icon="Message"
        >
          <template #append>
            <el-button
              :disabled="!!countdown || loading"
              @click="handleSendCode"
            >
              {{ countdown ? `${countdown}s后重试` : '获取验证码' }}
            </el-button>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item prop="verificationCode" class="mt-6">
        <el-input
          v-model="registerForm.verificationCode"
          placeholder="验证码"
          :prefix-icon="Key"
        />
      </el-form-item>

      <el-form-item prop="password" class="mt-6">
        <el-input
          v-model="registerForm.password"
          type="password"
          placeholder="密码"
          :prefix-icon="Lock"
          show-password
        />
      </el-form-item>

      <el-form-item class="mt-6">
        <el-button
          class="submit-btn"
          type="primary"
          :loading="loading"
          @click="handleRegister"
        >
          注册
        </el-button>
      </el-form-item>
    </el-form>

    <p class="login-text">
      已有账户？
      <a href="#" @click.prevent="switchToLogin">登录</a>
    </p>
  </div>
</template>

<style scoped>
.register-container {
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
  padding: 20px;
}

.form-subtitle {
  color: #666;
  margin-bottom: 24px;
  font-size: 14px;
}

:deep(.el-form-item) {
  margin-bottom: 20px;
}

:deep(.el-input__wrapper) {
  border-radius: 8px;
}

.submit-btn {
  width: 100%;
  border-radius: 8px;
  height: 40px;
  font-size: 16px;
}

.login-text {
  text-align: center;
  margin-top: 16px;
  color: #666;
}

.login-text a {
  color: #2a68fa;
  font-weight: 600;
  text-decoration: none;
}

.login-text a:hover {
  text-decoration: underline;
}
</style>
