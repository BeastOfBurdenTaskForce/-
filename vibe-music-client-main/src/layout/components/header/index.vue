<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { useDark, useToggle } from '@vueuse/core'
import Avatar from './components/avatar.vue'

const route = useRoute()
const router = useRouter()
const theme = themeStore()

const isDark = useDark({
  selector: 'html',
  attribute: 'class',
  valueDark: 'dark',
  valueLight: 'light',
})
const toggleDark = useToggle(isDark)

const toggleMode = () => {
  theme.setDark(!isDark.value)
  toggleDark()
}

// 使用computed替代ref+watch
const currentIcon = computed(() =>
  theme.isDark ? 'mdi:weather-night' : 'material-symbols:wb-sunny-outline-rounded'
)

// 使用computed getter/setter替代ref+watch
const searchText = computed({
  get: () => (route.query.query as string) || '',
  set: (value) => {
    if (value) {
      router.push('/library?query=' + value)
    }
  },
})

const handleSearch = () => {
  if (searchText.value) {
    router.push('/library?query=' + searchText.value)
  }
}
</script>

<template>
  <header class="header-shell glass-panel">
    <div class="header-sheen"></div>

    <button class="brand-link" @click="router.push('/')">
      <span class="brand-mark">
        <img src="\logo.svg" alt="logo" class="w-10 h-10" />
      </span>
      <span class="brand-copy">
        <strong>Vibe Music</strong>
        <small>Discover, Play, Ask AI</small>
      </span>
    </button>

    <div class="header-center">
      <div class="search-wrap">
        <Icon icon="mdi:magnify" class="search-icon" />
        <input
          v-model="searchText"
          type="text"
          class="search-input"
          placeholder="搜索歌曲、歌手或歌单"
          @keyup.enter="handleSearch"
        />
      </div>
    </div>

    <div class="header-actions">
      <button class="mode-toggle" @click="toggleMode">
        <Icon class="text-xl" :icon="currentIcon" />
      </button>

      <div class="avatar-shell">
        <Avatar />
      </div>
    </div>
  </header>
</template>

<style scoped>
.header-shell { position: relative; display: grid; grid-template-columns: auto minmax(320px, 520px) auto; align-items: center; gap: 20px; padding: 14px 18px; border-bottom: 1px solid rgba(148, 163, 184, 0.14); overflow: hidden; }
.header-sheen { position: absolute; inset: -100% auto auto -10%; width: 360px; height: 220px; background: radial-gradient(circle, rgba(96, 165, 250, 0.18), transparent 68%); pointer-events: none; }
.brand-link { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: 14px; min-width: 240px; }
.brand-mark { display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 20px; background: linear-gradient(135deg, rgba(59, 130, 246, 0.14), rgba(14, 165, 233, 0.08)); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 10px 24px rgba(37, 99, 235, 0.08); }
.brand-copy { display: flex; flex-direction: column; align-items: flex-start; }
.brand-copy strong { font-size: 24px; line-height: 1; color: #0f172a; }
.brand-copy small { margin-top: 6px; color: #64748b; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; }
.header-center { display: flex; justify-content: center; }
.search-wrap { position: relative; width: 100%; }
.search-icon { position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: #64748b; font-size: 20px; z-index: 1; }
.search-input { width: 100%; border: 1px solid rgba(148, 163, 184, 0.16); border-radius: 999px; background: rgba(255, 255, 255, 0.94); padding: 13px 20px 13px 46px; color: #0f172a; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.82), 0 10px 28px rgba(15, 23, 42, 0.04); transition: border-color 0.28s ease, box-shadow 0.28s ease, background-color 0.28s ease, transform 0.28s ease; }
.search-input:focus { outline: none; transform: translateY(-1px); border-color: rgba(37, 99, 235, 0.28); box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1), 0 16px 30px rgba(37, 99, 235, 0.08); background: rgba(255, 255, 255, 0.98); }
.header-actions { display: flex; align-items: center; justify-content: flex-end; gap: 10px; position: relative; z-index: 1; }
.mode-toggle, .avatar-shell { display: inline-flex; align-items: center; justify-content: center; min-width: 48px; height: 48px; border-radius: 999px; background: rgba(255, 255, 255, 0.92); border: 1px solid rgba(148, 163, 184, 0.14); box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06); }
.avatar-shell { padding: 0 8px; }
@media (max-width: 1024px) { .header-shell { grid-template-columns: auto 1fr auto; } .brand-copy small { display: none; } }
@media (max-width: 768px) { .header-shell { grid-template-columns: 1fr; gap: 12px; padding: 12px 14px; } .header-center { order: 3; } .header-actions { justify-content: flex-end; } .brand-link { min-width: 0; } }
</style>
