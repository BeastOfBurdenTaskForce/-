<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { UserStore } from '@/stores/modules/user'
import { ElMessage } from 'element-plus'
import AuthTabs from './AuthTabs.vue'

const userStore = UserStore()
const authVisible = ref(false)

onMounted(() => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('璇峰厛鐧诲綍')
    authVisible.value = true
  }
})

// 澶勭悊鐧诲綍鎴愬姛
const handleLoginSuccess = () => {
  authVisible.value = false
}
</script>

<template>
  <slot v-if="userStore.isLoggedIn"></slot>
  <AuthTabs v-model="authVisible" @success="handleLoginSuccess" />
</template> 
