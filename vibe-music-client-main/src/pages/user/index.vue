<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import { UserStore } from '@/stores/modules/user'
import defaultAvatar from '@/assets/user.jpg'
import {
  deleteUser,
  getUserInfo,
  updateUserAvatar,
  updateUserInfo,
} from '@/api/system'
import { isLegacyMediaUrl } from '@/utils/media'
import AuthTabs from '@/components/Auth/AuthTabs.vue'

const router = useRouter()
const userStore = UserStore()
const loading = ref(false)
const userFormRef = ref<FormInstance>()
const avatarDialogVisible = ref(false)
const avatarUrlInput = ref('')
const authVisible = ref(false)
const validateUsername = (_rule: unknown, value: string, callback: (error?: Error) => void) => {
  const trimmed = value.trim()
  if (!trimmed) {
    callback(new Error('??????'))
    return
  }
  if (trimmed.length > 50) {
    callback(new Error('?????????50???'))
    return
  }
  callback()
}

const defaultAvatarChoices = [
  'https://api.dicebear.com/9.x/shapes/png?seed=vibe-user-preset-1&size=800',
  'https://api.dicebear.com/9.x/shapes/png?seed=vibe-user-preset-2&size=800',
  'https://api.dicebear.com/9.x/shapes/png?seed=vibe-user-preset-3&size=800',
  'https://api.dicebear.com/9.x/shapes/png?seed=vibe-user-preset-4&size=800',
]

const userForm = reactive({
  userId: userStore.userInfo.userId,
  username: userStore.userInfo.username || '',
  phone: userStore.userInfo.phone || '',
  email: userStore.userInfo.email || '',
  introduction: userStore.userInfo.introduction || '',
})

const userRules = reactive<FormRules>({
  username: [
    {
      validator: validateUsername,
      trigger: 'blur',
    },
  ],
  phone: [
    {
      pattern: /^1[3-9]\d{9}$/,
      message: '请输入正确的手机号',
      trigger: 'blur',
    },
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' },
  ],
  introduction: [
    { max: 100, message: '简介不能超过100个字符', trigger: 'blur' },
  ],
})

const displayAvatar = computed(() => {
  const avatarUrl = userStore.userInfo.avatarUrl
  return avatarUrl && !isLegacyMediaUrl(avatarUrl) ? avatarUrl : defaultAvatar
})

const previewAvatarUrl = computed(() => {
  const value = avatarUrlInput.value.trim()
  return value || displayAvatar.value
})

const isValidAvatarUrl = (value: string) => {
  const trimmed = value.trim()
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:image/')
  )
}

const getDefaultAvatarChoice = () =>
  defaultAvatarChoices[Math.floor(Math.random() * defaultAvatarChoices.length)]

const syncUserForm = () => {
  userForm.userId = userStore.userInfo.userId
  userForm.username = userStore.userInfo.username || ''
  userForm.phone = userStore.userInfo.phone || ''
  userForm.email = userStore.userInfo.email || ''
  userForm.introduction = userStore.userInfo.introduction || ''
}

onMounted(() => {
  if (!userStore.isLoggedIn) {
    authVisible.value = true
    return
  }
  syncUserForm()
})

const handleAvatarClick = () => {
  const currentAvatar = userStore.userInfo.avatarUrl
  avatarUrlInput.value =
    currentAvatar && !isLegacyMediaUrl(currentAvatar)
      ? currentAvatar
      : getDefaultAvatarChoice()
  avatarDialogVisible.value = true
}

const useSuggestedAvatar = (avatarUrl: string) => {
  avatarUrlInput.value = avatarUrl
}

const handleAvatarSave = async () => {
  const avatarUrl = avatarUrlInput.value.trim()
  if (!isValidAvatarUrl(avatarUrl)) {
    ElMessage.warning('请输入有效的头像图片链接')
    return
  }

  try {
    const res = await updateUserAvatar(avatarUrl)
    if (res.code !== 0) {
      ElMessage.error(res.message || '头像更新失败')
      return
    }

    const userInfoResponse = await getUserInfo()
    if (userInfoResponse.code !== 0) {
      ElMessage.error(userInfoResponse.message || '获取用户信息失败')
      return
    }

    userStore.setUserInfo(userInfoResponse.data, userStore.userInfo.token)
    syncUserForm()
    avatarDialogVisible.value = false
    ElMessage.success('头像更新成功')
  } catch (error: any) {
    ElMessage.error(error.message || '头像更新失败')
  }
}

const handleSubmit = async () => {
  if (!userFormRef.value) return

  await userFormRef.value.validate(async (valid) => {
    if (!valid) return

    loading.value = true
    try {
      const response = await updateUserInfo(userForm)
      if (response.code !== 0) {
        ElMessage.error(response.message || '更新失败')
        return
      }

      const userInfoResponse = await getUserInfo()
      if (userInfoResponse.code !== 0) {
        ElMessage.error(userInfoResponse.message || '获取用户信息失败')
        return
      }

      userStore.setUserInfo(userInfoResponse.data, userStore.userInfo.token)
      syncUserForm()
      ElMessage.success('更新成功')
    } catch (error: any) {
      ElMessage.error(error.message || '更新失败')
    } finally {
      loading.value = false
    }
  })
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm(
      '注销账号后，所有数据将被清除且无法恢复，是否确认注销？',
      '警告',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    loading.value = true
    const response = await deleteUser()
    if (response.code !== 0) {
      ElMessage.error(response.message || '注销失败')
      return
    }

    userStore.clearUserInfo()
    ElMessage.success('账号已注销')
    router.push('/')
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '注销失败')
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="user-container">
    <h2 class="username">个人中心</h2>

    <div class="section">
      <div class="section-title">头像</div>
      <div class="user-header">
        <div class="avatar-wrapper" @click="handleAvatarClick">
          <el-avatar :src="displayAvatar" :size="100" />
          <div class="avatar-hover">
            <icon-ic:outline-photo-camera class="camera-icon" />
            <span>编辑头像</span>
          </div>
        </div>
      </div>
    </div>

    <el-dialog
      v-model="avatarDialogVisible"
      title="更新头像"
      width="560px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <div class="avatar-dialog">
        <div class="avatar-preview-panel">
          <img
            :src="previewAvatarUrl"
            alt="avatar preview"
            class="avatar-preview-image"
          />
        </div>

        <el-input
          v-model="avatarUrlInput"
          placeholder="请输入头像图片链接，例如 https://cdn.example.com/avatar.png"
          clearable
        />

        <div class="avatar-suggestions">
          <button
            v-for="avatar in defaultAvatarChoices"
            :key="avatar"
            type="button"
            class="suggestion-avatar"
            @click="useSuggestedAvatar(avatar)"
          >
            <img :src="avatar" alt="suggested avatar" />
          </button>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="avatarDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleAvatarSave">保存</el-button>
        </div>
      </template>
    </el-dialog>

    <el-form
      ref="userFormRef"
      :model="userForm"
      :rules="userRules"
      label-width="0"
      size="large"
      class="user-form"
    >
      <div class="section">
        <div class="section-title">用户名</div>
        <el-form-item prop="username">
          <el-input v-model="userForm.username" placeholder="用户名" />
        </el-form-item>
      </div>

      <div class="section">
        <div class="section-title">邮箱</div>
        <el-form-item prop="email">
          <el-input v-model="userForm.email" placeholder="邮箱" />
        </el-form-item>
      </div>

      <div class="section">
        <div class="section-title">联系电话</div>
        <el-form-item prop="phone">
          <el-input v-model="userForm.phone" placeholder="联系电话" />
        </el-form-item>
      </div>

      <div class="section">
        <div class="section-title">简介</div>
        <el-form-item prop="introduction">
          <el-input
            v-model="userForm.introduction"
            type="textarea"
            :rows="4"
            placeholder="编辑个人简介"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
      </div>

      <el-form-item class="button-group">
        <div class="button-row">
          <el-button
            type="primary"
            :loading="loading"
            @click="handleSubmit"
            class="submit-btn"
          >
            更新信息
          </el-button>
          <el-button
            type="danger"
            :loading="loading"
            @click="handleDelete"
            class="submit-btn"
          >
            注销账号
          </el-button>
        </div>
      </el-form-item>
    </el-form>

    <AuthTabs v-model="authVisible" />
  </div>
</template>

<style scoped>
.user-container {
  max-width: 1000px;
  margin: 30px auto;
  padding: 30px 40px 15px;
  background-color: var(--el-bg-color);
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.user-header {
  display: flex;
  margin-bottom: 20px;
}

.username {
  margin: 0 0 20px;
  font-size: 20px;
  color: var(--el-text-color-primary);
  font-weight: 500;
}

.user-form {
  max-width: 100%;
  margin: 0;
}

:deep(.el-form-item) {
  margin-bottom: 24px;
}

:deep(.el-input__wrapper) {
  border-radius: 8px;
  background-color: var(--el-fill-color-blank);
  box-shadow: 0 0 0 1px var(--el-border-color) inset !important;
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px var(--el-border-color-hover) inset !important;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px var(--el-color-primary) inset !important;
}

:deep(.el-textarea__inner) {
  border-radius: 8px;
  resize: none;
  background-color: var(--el-fill-color-blank);
  box-shadow: 0 0 0 1px var(--el-border-color) inset !important;
}

:deep(.el-textarea__inner:hover) {
  box-shadow: 0 0 0 1px var(--el-border-color-hover) inset !important;
}

:deep(.el-textarea__inner:focus) {
  box-shadow: 0 0 0 1px var(--el-color-primary) inset !important;
}

.section {
  margin-bottom: 24px;
}

.section-title {
  margin-bottom: 8px;
  color: var(--el-text-color-regular);
  font-size: 14px;
}

.avatar-wrapper {
  position: relative;
  cursor: pointer;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  overflow: hidden;
}

.avatar-hover {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: rgba(0, 0, 0, 0.5);
  opacity: 0;
  transition: opacity 0.3s;
  color: #fff;
  font-size: 14px;
}

.avatar-hover .camera-icon {
  font-size: 24px;
  margin-bottom: 4px;
}

.avatar-wrapper:hover .avatar-hover {
  opacity: 1;
}

.avatar-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.avatar-preview-panel {
  display: flex;
  justify-content: center;
  padding: 12px 0;
}

.avatar-preview-image {
  width: 160px;
  height: 160px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid var(--el-border-color);
  background: var(--el-fill-color-light);
}

.avatar-suggestions {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.suggestion-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: 12px;
  border: 1px solid var(--el-border-color);
  background: var(--el-bg-color);
  transition:
    border-color 0.2s ease,
    transform 0.2s ease;
}

.suggestion-avatar:hover {
  border-color: var(--el-color-primary);
  transform: translateY(-1px);
}

.suggestion-avatar img {
  width: 56px;
  height: 56px;
  border-radius: 50%;
}

.button-group {
  margin-top: 40px;
}

.button-row {
  width: 100%;
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

.submit-btn {
  min-width: 140px;
  border-radius: 8px;
}
</style>
