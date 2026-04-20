<script setup lang="ts">
import AuthTabs from '@/components/Auth/AuthTabs.vue'
import { useImageFallback } from '@/hooks/useImageFallback'
import { useFavoriteStore } from '@/stores/modules/favorite'
import { UserStore } from '@/stores/modules/user'
import { getCoverVariantStyle } from '@/utils/mediaVariant'
import { Icon } from '@iconify/vue'
import { ElMessage } from 'element-plus'
import { MenuData } from './data'
import { PROTECTED_ROUTES } from '@/constants'

const route = useRoute()
const router = useRouter()
const user = UserStore()
const favoriteStore = useFavoriteStore()
const authVisible = ref(false)

const handleProtectedRoute = (path: string) => {
  if (!user.isLoggedIn && PROTECTED_ROUTES.includes(path as typeof PROTECTED_ROUTES[number])) {
    ElMessage.warning('请先登录')
    authVisible.value = true
    return false
  }
  return true
}

watch(
  () => user.isLoggedIn,
  (newVal) => {
    if (newVal) {
      favoriteStore.getFavoritePlaylists()
    } else {
      favoriteStore.clearFavoritePlaylists()
    }
  },
  { immediate: true }
)

const { handleImageError } = useImageFallback()

const resolvePlaylistVariant = (item: { id?: number; name?: string }, index: number) =>
  getCoverVariantStyle(item.id || item.name || index)
</script>

<template>
  <aside class="aside-shell glass-panel hidden h-full w-64 overflow-hidden md:block">
    <nav class="box-border flex h-full flex-1 flex-col space-y-4 overflow-hidden p-4">
      <div v-for="(group, index) in MenuData" :key="index" class="flex w-full flex-col gap-1">
        <h3 class="ml-4 text-sm font-semibold text-inactive">{{ group.title }}</h3>
        <div
          v-for="(item, itemIndex) in group.children"
          :key="itemIndex"
          class="menu-item mx-2 flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-3 text-lg text-primary-foreground transition duration-300"
          :class="{
            'bg-activeMenuBg': route.path === item.router,
            'hover:bg-hoverMenuBg': route.path !== item.router,
          }"
          @click="handleProtectedRoute(item.router) && router.push(item.router)"
        >
          <Icon :icon="item.icon" />
          <span>{{ item.title }}</span>
          <span class="!ml-auto rounded-lg border-border bg-emphasis p-1 text-xs text-primary-foreground"></span>
        </div>
      </div>

      <div v-if="user.isLoggedIn" class="flex w-full flex-col gap-1">
        <h3 class="ml-4 text-sm font-semibold text-inactive">
          收藏的歌单（{{ favoriteStore.favoritePlaylists.length }}）
        </h3>
        <el-scrollbar>
          <el-skeleton v-if="favoriteStore.loading" :loading="favoriteStore.loading" animated :count="3">
            <template #template>
              <div class="mx-2 flex items-center space-x-2 p-2">
                <el-skeleton-item variant="image" style="width: 28px; height: 28px" />
                <el-skeleton-item variant="text" style="width: 130px" />
              </div>
            </template>
          </el-skeleton>

          <template v-else>
            <div
              v-for="(item, index) in favoriteStore.favoritePlaylists"
              :key="item.id"
              class="favorite-item mx-2 my-1 flex cursor-pointer items-center gap-2 rounded-2xl px-2 py-2 text-sm text-primary-foreground transition duration-300"
              :class="{
                'bg-activeMenuBg': route.path === `/playlist/${item.id}`,
                'hover:bg-hoverMenuBg': route.path !== `/playlist/${item.id}`,
              }"
              @click="router.push(`/playlist/${item.id}`)"
            >
              <el-image
                lazy
                :src="item.coverImgUrl"
                class="h-10 w-10 flex-shrink-0 rounded-md"
                :alt="item.name"
                :style="resolvePlaylistVariant(item, index)"
                @error="handleImageError"
              />
              <div class="min-w-0 flex-1">
                <span class="line-clamp-2 text-sm leading-normal">{{ item.name }}</span>
              </div>
            </div>
          </template>
        </el-scrollbar>
      </div>
    </nav>

    <AuthTabs v-model="authVisible" />
  </aside>
</template>

<style scoped>
.aside-shell {
  border-right: 1px solid rgba(148, 163, 184, 0.16);
  box-shadow: inset -1px 0 0 rgba(255, 255, 255, 0.7);
}

.menu-item,
.favorite-item {
  border: 1px solid transparent;
}

.menu-item:hover,
.favorite-item:hover {
  border-color: rgba(37, 99, 235, 0.16);
  transform: translateX(2px);
}
</style>
