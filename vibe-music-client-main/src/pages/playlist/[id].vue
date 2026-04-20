<script setup lang="ts">
defineOptions({
  name: 'PlaylistDetailPage',
})

import {
  addPlaylistComment,
  deleteComment,
  getPlaylistDetail,
  likeComment,
} from '@/api/system'
import type { PlaylistDetail, Song } from '@/api/interface'
import coverImg from '@/assets/cover.png'
import Table from '@/components/Table.vue'
import { useFavoriteStore } from '@/stores/modules/favorite'
import { usePlaylistStore } from '@/stores/modules/playlist'
import { UserStore } from '@/stores/modules/user'
import {
  pickFallbackAudio,
  pickFallbackAvatar,
  pickFallbackCover,
} from '@/utils/fallbackMedia'
import { sanitizeAudioUrl, sanitizeImageUrl } from '@/utils/media'
import { getCoverVariantStyle } from '@/utils/mediaVariant'
import { formatNumber } from '@/utils'
import { ElMessage } from 'element-plus'

const route = useRoute()
const audui = AudioStore()
const playlistStore = usePlaylistStore()
const favoriteStore = useFavoriteStore()
const userStore = UserStore()
const playlist = computed(() => playlistStore.playlist)
const songs = computed(() => playlistStore.songs)
const { loadTrack, play } = useAudioPlayer()

const activeTab = ref('songs')
const commentContent = ref('')
const maxLength = 180

interface PlaylistComment {
  commentId: number
  username: string
  userAvatar: string
  content: string
  createTime: string
  likeCount: number
}

const isCollected = computed(() => {
  const playlistId = Number(route.params.id)
  return favoriteStore.favoritePlaylists.some((item) => item.id === playlistId)
})

const comments = computed(() => {
  const rawComments = (playlistStore.playlist?.comments ||
    []) as PlaylistComment[]
  return rawComments
    .map((comment, index) => ({
      ...comment,
      userAvatar: pickFallbackAvatar(
        comment.commentId || `${comment.username}-${index}`
      ),
      likeCount: comment.likeCount,
    }))
    .sort((a, b) => b.commentId - a.commentId)
})

const currentUsername = computed(() => userStore.userInfo?.username || '')
const routePlaylistSeed = computed(() =>
  Array.isArray(route.params.id)
    ? route.params.id.join('-')
    : String(route.params.id || 'playlist-detail')
)

const handleImageError = (
  e: Event,
  type: 'cover' | 'avatar' = 'cover',
  index = 0
) => {
  const target = e.target as HTMLImageElement
  target.src =
    type === 'cover'
      ? pickFallbackCover(index) || coverImg
      : pickFallbackAvatar(index)
}

const resolvePlaylistVariant = computed(() =>
  getCoverVariantStyle(playlist.value?.name || routePlaylistSeed.value)
)

const resolveCreatorVariant = computed(() =>
  getCoverVariantStyle(
    `${playlist.value?.creator?.nickname || routePlaylistSeed.value || 'creator'}-detail`
  )
)

const resolveCommentVariant = (comment: PlaylistComment, index: number) =>
  getCoverVariantStyle(comment.commentId || `${comment.username}-${index}`)

const toggleCollect = async () => {
  try {
    const playlistId = Number(route.params.id)
    if (isCollected.value) {
      await favoriteStore.cancelCollectPlaylist(playlistId)
    } else {
      await favoriteStore.collectPlaylist(playlistId)
    }
  } catch {
    ElMessage.error('操作失败')
  }
}

const applyFallbackPlaylist = (playlistId: number) => {
  const fallbackSongs: Song[] = Array.from({ length: 6 }, (_, index) => ({
    songId: playlistId * 100 + index,
    songName: [
      'Midnight Vibe',
      'City Motion',
      'After Rain',
      'Focus Loop',
      'Blue Window',
      'Late Platform',
    ][index],
    artistName: [
      'Vibe Music Lab',
      'Neon Drive',
      'Late Hour',
      'Quiet Syntax',
      'Blue Metro',
      'Night Echo',
    ][index],
    album: [
      'Night Session',
      'Transit',
      'Weather Notes',
      'Work Mode',
      'Glass City',
      'Platform Lights',
    ][index],
    duration: '210',
    coverUrl: pickFallbackCover(playlistId * 100 + index),
    audioUrl: pickFallbackAudio(playlistId * 100 + index),
    likeStatus: 0,
    releaseTime: '',
  }))

  playlistStore.setSongs(fallbackSongs)
  playlistStore.setPlaylistInfo({
    name: 'Vibe 推荐歌单',
    description:
      '当前展示的是本地图片和示例内容，后端恢复后会自动切换为真实歌单信息。',
    coverImgUrl: pickFallbackCover(0),
    creator: {
      nickname: 'Vibe Music',
      avatarUrl: pickFallbackAvatar(0),
    },
    trackCount: fallbackSongs.length,
    tracks: fallbackSongs,
    commentCount: 2,
    tags: ['推荐', '夜晚', '专注'],
    comments: [
      {
        commentId: 1,
        username: 'Vibe User',
        userAvatar: pickFallbackAvatar(1),
        content: '这组图片和内容现在已经可以稳定显示了。',
        createTime: '2026-03-10',
        likeCount: 3,
      },
      {
        commentId: 2,
        username: 'Music Fan',
        userAvatar: pickFallbackAvatar(2),
        content: '等后端恢复之后，再替换成真实歌单数据。',
        createTime: '2026-03-10',
        likeCount: 1,
      },
    ],
  })
}

const refreshPlaylistDetail = async (playlistId: number) => {
  try {
    const res = await getPlaylistDetail(playlistId)
    if (
      res.code !== 0 ||
      !res.data ||
      typeof res.data !== 'object' ||
      !('songs' in res.data)
    ) {
      throw new Error()
    }

    const playlistData = res.data as PlaylistDetail
    const convertedSongs: Song[] = playlistData.songs.map((song, index) => ({
      songId: song.songId,
      songName: song.songName,
      artistName: song.artistName,
      album: song.album,
      duration: song.duration,
      coverUrl: sanitizeImageUrl(
        song.coverUrl,
        pickFallbackCover(song.songId || `${song.songName}-${index}`)
      ),
      audioUrl: sanitizeAudioUrl(
        song.audioUrl,
        pickFallbackAudio(song.songId || `${song.songName}-${index}`)
      ),
      likeStatus: song.likeStatus,
      releaseTime: song.releaseTime,
    }))

    playlistStore.setSongs(convertedSongs)
    playlistStore.setPlaylistInfo({
      name: playlistData.title,
      description: playlistData.introduction,
      coverImgUrl: sanitizeImageUrl(
        playlistData.coverUrl,
        pickFallbackCover(playlistId)
      ),
      creator: {
        nickname: 'Vibe Music',
        avatarUrl: pickFallbackAvatar(playlistId),
      },
      trackCount: playlistData.songs.length,
      tracks: convertedSongs,
      commentCount: playlistData.comments?.length || 0,
      tags: [],
      comments:
        playlistData.comments?.map((item, index) => ({
          ...item,
          userAvatar: pickFallbackAvatar(
            item.commentId || `${item.username}-${index}`
          ),
        })) || [],
    })
  } catch {
    applyFallbackPlaylist(playlistId)
  }
}

const handleComment = async () => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    return
  }

  if (!commentContent.value.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }

  try {
    const playlistId = Number(route.params.id)
    const content = commentContent.value.trim()
    const res = await addPlaylistComment({ playlistId, content })

    if (res.code !== 0) {
      ElMessage.error('评论发布失败')
      return
    }

    ElMessage.success('评论发布成功')
    commentContent.value = ''
    await refreshPlaylistDetail(playlistId)
  } catch {
    ElMessage.error('评论发布失败')
  }
}

const handleLike = async (comment: PlaylistComment) => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    return
  }

  try {
    const res = await likeComment(comment.commentId)
    if (res.code !== 0) {
      ElMessage.error('点赞失败')
      return
    }

    playlistStore.setPlaylistInfo({
      ...playlistStore.playlist!,
      comments: comments.value.map((item) =>
        item.commentId === comment.commentId
          ? { ...item, likeCount: item.likeCount + 1 }
          : item
      ),
    })
    ElMessage.success('点赞成功')
  } catch {
    ElMessage.error('点赞失败')
  }
}

const handleDelete = async (comment: PlaylistComment) => {
  try {
    const res = await deleteComment(comment.commentId)
    if (res.code !== 0) {
      ElMessage.error('删除失败')
      return
    }

    ElMessage.success('删除成功')
    await refreshPlaylistDetail(Number(route.params.id))
  } catch {
    ElMessage.error('删除失败')
  }
}

watch(
  () => route.params.id,
  async (id) => {
    if (!id) return
    playlistStore.setPlaylistInfo(null)
    playlistStore.setSongs([])
    await refreshPlaylistDetail(Number(id))
  },
  { immediate: true }
)

const handlePlayAll = async () => {
  audui.setAudioStore('trackList', [])
  if (!songs.value.length) return

  const result = songs.value.map((song, index) => ({
    id: song.songId.toString(),
    title: song.songName,
    artist: song.artistName,
    album: song.album,
    cover: sanitizeImageUrl(
      song.coverUrl,
      pickFallbackCover(song.songId || `${song.songName}-${index}`)
    ),
    url: sanitizeAudioUrl(
      song.audioUrl,
      pickFallbackAudio(song.songId || `${song.songName}-${index}`)
    ),
    duration: parseFloat(song.duration) * 1000,
    likeStatus: song.likeStatus,
  }))

  audui.setAudioStore('trackList', result)
  audui.setAudioStore('currentSongIndex', 0)
  await loadTrack()
  play()
}
</script>

<template>
  <div class="flex flex-1 flex-col bg-background md:overflow-hidden">
    <div class="flex flex-col gap-6 p-6 md:flex-row">
      <div class="h-60 w-60 flex-shrink-0">
        <img
          :alt="playlist?.name"
          class="h-full w-full rounded-lg object-cover shadow-lg"
          :src="playlist?.coverImgUrl || pickFallbackCover(0)"
          :style="resolvePlaylistVariant"
          @error="handleImageError($event, 'cover', 0)"
        />
      </div>
      <div class="flex flex-col justify-between">
        <div>
          <h1 class="mb-2 text-3xl font-bold">{{ playlist?.name }}</h1>
          <p
            class="mb-4 line-clamp-2 text-muted-foreground"
            :title="playlist?.description"
          >
            {{ playlist?.description }}
          </p>
          <div
            class="mb-4 flex items-center gap-2 text-sm text-muted-foreground"
          >
            <span
              class="relative flex h-6 w-6 shrink-0 overflow-hidden rounded-full"
            >
              <img
                class="aspect-square h-full w-full"
                :alt="playlist?.creator.nickname"
                :src="playlist?.creator.avatarUrl || pickFallbackAvatar(0)"
                :style="resolveCreatorVariant"
                @error="handleImageError($event, 'avatar', 0)"
              />
            </span>
            <span>{{ playlist?.creator.nickname }}</span>
            <span>·</span>
            <span>{{ playlist?.trackCount }} 首歌曲</span>
          </div>
          <div
            v-if="playlist?.tags?.length"
            class="flex items-center gap-2 text-sm text-muted-foreground"
          >
            <el-tag
              v-for="tag in playlist?.tags"
              :key="tag"
              class="text-sm"
              effect="dark"
              >{{ tag }}</el-tag
            >
          </div>
        </div>
        <div class="mt-4 flex items-center gap-4">
          <button
            class="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-8 text-sm font-medium text-white transition-colors hover:bg-primary/90"
            @click="handlePlayAll"
          >
            <icon-solar:play-line-duotone />
            播放全部
          </button>
          <button
            class="inline-flex h-10 w-10 items-center justify-center rounded-lg border-2 border-gray-300 bg-hoverMenuBg text-sm font-medium transition-colors"
            :class="{ 'text-red-500': isCollected }"
            @click="toggleCollect"
          >
            <icon-ic:round-favorite v-if="isCollected" class="text-xl" />
            <icon-ic:round-favorite-border v-else class="text-xl" />
          </button>
        </div>
      </div>
    </div>

    <div class="flex min-h-0 flex-1 flex-col overflow-hidden px-6">
      <div class="border-b pb-1">
        <div
          class="mb-2 inline-flex h-10 w-full items-center justify-start rounded-lg bg-muted/70 p-1 text-muted-foreground"
        >
          <button
            v-for="tab in [
              { name: '歌曲', value: 'songs' },
              { name: '评论', value: 'comments' },
            ]"
            :key="tab.value"
            class="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-all"
            :class="{
              'bg-activeMenuBg text-foreground shadow-sm':
                activeTab === tab.value,
            }"
            @click="activeTab = tab.value"
          >
            {{ tab.name }}
          </button>
        </div>
      </div>

      <div class="min-h-0 flex-1 overflow-y-auto">
        <div v-show="activeTab === 'songs'">
          <Table :data="songs" />
        </div>

        <div v-show="activeTab === 'comments'" class="py-4">
          <div class="mb-4 p-4">
            <div class="mr-8 flex items-start gap-3">
              <div class="flex-1">
                <el-input
                  v-model="commentContent"
                  type="textarea"
                  :rows="3"
                  :maxlength="maxLength"
                  placeholder="说点什么吧"
                  resize="none"
                  show-word-limit
                />
                <div class="mr-1 mt-4 flex items-center justify-end">
                  <button
                    class="rounded-full bg-primary px-6 py-1.5 text-sm text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                    :disabled="!commentContent.trim()"
                    @click="handleComment"
                  >
                    发布
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="mb-6 ml-6">
            <h3 class="mb-4 font-bold">
              最新评论（{{ formatNumber(playlist?.commentCount ?? 0) }}）
            </h3>
            <div v-if="comments.length">
              <template
                v-for="(comment, index) in comments"
                :key="comment.commentId"
              >
                <div class="group mr-12 flex gap-3 py-4">
                  <div
                    class="mt-0.5 h-10 w-10 flex-shrink-0 overflow-hidden rounded-full"
                  >
                    <img
                      :src="comment.userAvatar || pickFallbackAvatar(index)"
                      alt="avatar"
                      class="h-full w-full object-cover"
                      :style="resolveCommentVariant(comment, index)"
                      @error="handleImageError($event, 'avatar', index)"
                    />
                  </div>
                  <div class="flex-1">
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-medium text-blue-500">{{
                        comment.username
                      }}</span>
                    </div>
                    <p class="mb-2 mt-1 text-sm">{{ comment.content }}</p>
                    <div
                      class="flex items-center justify-between text-sm text-gray-400"
                    >
                      <span class="text-xs">{{ comment.createTime }}</span>
                      <div class="flex items-center gap-4">
                        <button
                          v-if="comment.username === currentUsername"
                          class="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 hover:text-red-500"
                          @click="handleDelete(comment)"
                        >
                          <icon-material-symbols:delete-outline />
                          <span>删除</span>
                        </button>
                        <button
                          class="mr-1 flex items-center gap-1 hover:text-gray-600"
                          @click="handleLike(comment)"
                        >
                          <span>{{ formatNumber(comment.likeCount) }}</span>
                          <icon-material-symbols:thumb-up />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="mr-12 border-b border-gray-300/70"></div>
              </template>
            </div>
            <div v-else class="py-8 text-center text-gray-500">
              <p>暂无评论，快来抢沙发吧。</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
:deep(.el-input__wrapper) {
  border-radius: 8px;
}

:deep(.el-textarea__inner) {
  border-radius: 12px !important;
}
</style>
