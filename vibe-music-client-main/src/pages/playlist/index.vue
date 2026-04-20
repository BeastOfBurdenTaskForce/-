<script setup lang="ts">
import coverImg from '@/assets/cover.png'
import { getAllPlaylists, getFavoritePlaylists } from '@/api/system'
import { pickFallbackAvatar, pickFallbackCover } from '@/utils/fallbackMedia'
import { sanitizeImageUrl } from '@/utils/media'
import { getCoverVariantStyle } from '@/utils/mediaVariant'
import { ElNotification } from 'element-plus'
import type { ComponentSize } from 'element-plus'

const router = useRouter()
const selected = ref('all')
const searchKeyword = ref('')
const playTags = ref<{ name: string }[]>([
  { name: '全部' },
  { name: '爵士布鲁斯' },
  { name: '欧美流行' },
  { name: '华语流行' },
  { name: '粤语流行' },
  { name: '国风流行' },
  { name: '韩语流行' },
  { name: '日本流行' },
  { name: '说唱' },
  { name: '非洲节拍' },
  { name: '原声带' },
  { name: '轻音乐' },
  { name: '摇滚' },
  { name: '朋克' },
  { name: '电子' },
  { name: '国风' },
  { name: '乡村' },
  { name: '古典' },
])
const selectedTag = ref('全部')
const currentPage = ref(1)
const pageSize = ref(8)

const state = reactive({
  size: 'default' as ComponentSize,
  disabled: false,
  background: false,
  layout: 'total, sizes, prev, pager, next, jumper',
  total: 0,
  pageSizes: [8, 16, 24, 32],
})

const playlistsList = [
  { name: '精选歌单', value: 'all' },
  { name: '我的收藏', value: 'favorite' },
]

const buildFallbackPlaylists = (count = pageSize.value) =>
  Array.from({ length: count }, (_, index) => ({
    id: 1000 + index,
    name: [
      '凌晨耳机时刻',
      '城市通勤节拍',
      '雨天玻璃窗',
      '专注工作流',
      '晚风 City Pop',
      '独处房间',
    ][index % 6],
    coverImgUrl: pickFallbackCover(index),
    creator: {
      nickname: 'Vibe Music',
      avatarUrl: pickFallbackAvatar(index),
    },
  }))

const playlists = ref<any[]>(buildFallbackPlaylists())

const applyPlaylists = (items: any[], total?: number) => {
  playlists.value = (items.length ? items : buildFallbackPlaylists()).map(
    (item, index) => ({
      id: item.playlistId ?? item.id ?? 1000 + index,
      name: item.title ?? item.name ?? `Vibe Playlist ${index + 1}`,
      coverImgUrl: sanitizeImageUrl(
        item.coverImgUrl ?? item.coverUrl ?? item.picUrl,
        pickFallbackCover(
          item.playlistId ?? item.id ?? item.title ?? item.name ?? index
        )
      ),
      creator: {
        nickname: item.creator?.nickname ?? 'Vibe Music',
        avatarUrl: sanitizeImageUrl(
          item.creator?.avatarUrl ?? item.creator?.userAvatar,
          pickFallbackAvatar(
            item.creator?.userId ??
              item.playlistId ??
              item.id ??
              item.title ??
              item.name ??
              index
          )
        ),
      },
    })
  )
  state.total = total ?? playlists.value.length
}

const getPlaylists = async () => {
  try {
    const params = {
      pageNum: currentPage.value,
      pageSize: pageSize.value,
      title: searchKeyword.value || null,
      style: selectedTag.value === '全部' ? null : selectedTag.value,
    }

    const res =
      selected.value === 'favorite'
        ? await getFavoritePlaylists(params)
        : await getAllPlaylists(params)
    if (
      res.code !== 0 ||
      !res.data ||
      typeof res.data !== 'object' ||
      !('items' in res.data)
    ) {
      throw new Error()
    }

    const pageData = res.data as { items: any[]; total: number }
    applyPlaylists(pageData.items ?? [], pageData.total)
  } catch {
    applyPlaylists([], pageSize.value)
    ElNotification({
      type: 'warning',
      message: '歌单接口暂不可用，已切换为本地展示内容',
      duration: 2000,
    })
  }
}

const selectPlaylist = (playlist: string) => {
  selected.value = playlist
  void getPlaylists()
}

const handleSearch = () => {
  currentPage.value = 1
  void getPlaylists()
}

const handleKeyPress = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    handleSearch()
  }
}

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement
  target.src = coverImg
}

const handleAvatarError = (e: Event, index = 0) => {
  const target = e.target as HTMLImageElement
  target.src = playlists.value[index]?.coverImgUrl || pickFallbackAvatar(index)
}

const resolvePlaylistVariant = (playlist: any, index: number) =>
  getCoverVariantStyle(playlist.id || playlist.name || index)

const resolveCreatorVariant = (playlist: any, index: number) =>
  getCoverVariantStyle(
    `${playlist.creator?.nickname || playlist.id || 'creator'}-${index}`
  )

onMounted(() => {
  void getPlaylists()
})
</script>

<template>
  <div class="flex flex-1 flex-col overflow-hidden bg-background px-4 py-2">
    <div class="py-4">
      <div class="flex flex-col gap-4 sm:flex-row">
        <div class="relative flex-grow">
          <icon-mdi:magnify
            class="absolute left-2 top-1/2 -translate-y-1/2 transform text-muted-foreground"
          />
          <input
            v-model="searchKeyword"
            @keydown="handleKeyPress"
            class="flex h-10 w-72 rounded-lg border border-input bg-background px-3 py-2 pl-10 text-sm transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-0"
            placeholder="搜索歌单..."
            type="search"
          />
        </div>
        <el-select v-model="selectedTag" class="w-48" @change="getPlaylists">
          <el-option
            v-for="item in playTags"
            :key="item.name"
            :label="item.name"
            :value="item.name"
          />
        </el-select>
      </div>
    </div>

    <div class="flex flex-grow cursor-pointer flex-col overflow-x-hidden">
      <div class="border-b pb-1">
        <div
          class="mb-2 inline-flex h-10 w-full items-center justify-start overflow-x-auto rounded-lg bg-muted/70 p-1 text-muted-foreground"
        >
          <button
            v-for="playlist in playlistsList"
            :key="playlist.value"
            class="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-all"
            :class="{
              'bg-activeMenuBg text-foreground shadow-sm':
                selected === playlist.value,
            }"
            @click="selectPlaylist(playlist.value)"
          >
            {{ playlist.name }}
          </button>
        </div>
      </div>

      <div class="my-2 flex-1 overflow-x-auto">
        <div class="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-6">
          <div
            v-for="(playlist, index) in playlists"
            :key="playlist.id"
            class="overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm transition duration-300 hover:bg-background hover:shadow-lg"
            @click="router.push('/playlist/' + playlist.id)"
          >
            <div class="relative">
              <el-image
                lazy
                :alt="playlist.name"
                class="aspect-square w-full object-cover"
                :src="playlist.coverImgUrl"
                :style="resolvePlaylistVariant(playlist, index)"
                @error="handleImageError"
              />
              <button
                class="absolute bottom-2 right-2 inline-flex h-10 w-10 items-center justify-center gap-2 rounded-full bg-secondary text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80"
              >
                <icon-solar:play-line-duotone class="h-4 w-4" />
              </button>
            </div>
            <div class="px-4 pb-4 pt-3">
              <h3
                class="mb-2 line-clamp-1 text-base font-semibold tracking-tight"
              >
                {{ playlist.name }}
              </h3>
              <div class="flex items-center text-sm text-muted-foreground">
                <span
                  class="relative mr-2 flex h-6 w-6 shrink-0 overflow-hidden rounded-full"
                >
                  <img
                    class="aspect-square h-full w-full object-cover"
                    :alt="playlist.creator.nickname"
                    :src="playlist.creator.avatarUrl"
                    :style="resolveCreatorVariant(playlist, index)"
                    @error="handleAvatarError($event, index)"
                  />
                </span>
                <span>{{ playlist.creator.nickname }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <nav class="mx-auto mt-3 flex w-full justify-center">
      <el-pagination
        v-model:page-size="pageSize"
        v-model:currentPage="currentPage"
        v-bind="state"
        class="mb-3"
        @size-change="getPlaylists"
        @current-change="getPlaylists"
      />
    </nav>
  </div>
</template>
