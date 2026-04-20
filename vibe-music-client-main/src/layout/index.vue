<script setup lang="ts">
import AuthTabs from '@/components/Auth/AuthTabs.vue'
import { useAuthStore } from '@/stores/modules/auth'
import Header from './components/header/index.vue'
import Aside from './components/aside/index.vue'
import Main from './components/main/index.vue'
import Footer from './components/footer/index.vue'
import AiMusicAssistant from '@/components/Common/AiMusicAssistant.vue'
import { AudioPlayer } from '@/hooks/useAudioPlayer'

const authStore = useAuthStore()

provide('audioPlayer', AudioPlayer())
</script>

<template>
  <div class="layout-shell absolute flex h-full w-full flex-col">
    <div class="layout-frame flex h-full w-full flex-col overflow-hidden">
      <Header />
      <div class="flex flex-1 overflow-hidden">
        <Aside />
        <Main />
      </div>
      <Footer />
      <AiMusicAssistant />
      <AuthTabs v-model="authStore.authDialogVisible" />
    </div>
  </div>
</template>

<style scoped>
.layout-shell {
  background:
    radial-gradient(circle at top left, rgba(191, 219, 254, 0.22), transparent 28%),
    radial-gradient(circle at bottom right, rgba(196, 181, 253, 0.12), transparent 22%),
    linear-gradient(180deg, #f8fafc 0%, #eef4ff 100%);
}

.layout-frame {
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(8px);
}

:global(html.dark) .layout-shell {
  background:
    radial-gradient(circle at top left, rgba(59, 130, 246, 0.18), transparent 26%),
    radial-gradient(circle at bottom right, rgba(34, 197, 94, 0.1), transparent 22%),
    linear-gradient(180deg, #0f172a 0%, #111827 100%);
}

:global(html.dark) .layout-frame {
  background: rgba(15, 23, 42, 0.84);
}
</style>
