<script setup lang="ts">
defineOptions({
  name: 'ArtistDetailPage',
})

import userAvatar from '@/assets/user.jpg'
import { getArtistDetail } from '@/api/system'
import type { Song } from '@/api/interface'
import Table from '@/components/Table.vue'
import { useArtistStore } from '@/stores/modules/artist'
import {
  pickFallbackAudio,
  pickFallbackAvatar,
  pickFallbackCover,
} from '@/utils/fallbackMedia'
import { sanitizeAudioUrl, sanitizeImageUrl } from '@/utils/media'
import { ElMessage } from 'element-plus'
import { useRoute } from 'vue-router'

interface ArtistDetailResponse {
  artistId: number
  artistName: string
  avatar: string
  birth: string
  area: string
  introduction: string
  songs: any[]
}

const route = useRoute()
const artistStore = useArtistStore()
const artistInfo = computed(() => artistStore.artistInfo)

const applyFallbackArtist = (id: number) => {
  artistStore.setArtistInfo({
    artistId: id,
    artistName: 'Vibe Featured Artist',
    avatar: pickFallbackAvatar(id),
    birth: '',
    area: 'Global',
    introduction:
      '当前使用本地展示资料，待后端接口恢复后会自动切换为真实歌手信息。',
    songs: Array.from({ length: 6 }, (_, index) => ({
      songId: id * 100 + index,
      songName: [
        'Midnight Vibe',
        'Blue Commute',
        'After Rain',
        'Focus Loop',
        'Late Platform',
        'Night Echo',
      ][index],
      artistName: 'Vibe Featured Artist',
      album: [
        'Night Session',
        'Transit',
        'Weather Notes',
        'Work Mode',
        'Platform Lights',
        'After Hours',
      ][index],
      duration: '210',
      coverUrl: pickFallbackCover(id * 100 + index),
      audioUrl: pickFallbackAudio(id * 100 + index),
      likeStatus: 0,
      releaseTime: '',
    })) as Song[],
  })
}

const fetchArtistDetail = async () => {
  const id = route.params.id
  const numericId = parseInt(id.toString())

  try {
    artistStore.setArtistInfo(null)
    const res = await getArtistDetail(numericId)

    if (res.code !== 0 || !res.data) {
      applyFallbackArtist(numericId)
      ElMessage.warning(res.message || '歌手信息暂不可用，已切换为展示内容')
      return
    }

    const artistData = res.data as ArtistDetailResponse
    artistStore.setArtistInfo({
      artistId: artistData.artistId,
      artistName: artistData.artistName || '未知歌手',
      avatar: pickFallbackAvatar(artistData.artistId || numericId),
      birth: artistData.birth || '',
      area: artistData.area || '未知地区',
      introduction: artistData.introduction || '暂无简介',
      songs: (artistData.songs || []).map((song, index) => ({
        ...song,
        coverUrl: sanitizeImageUrl(
          song.coverUrl,
          pickFallbackCover(song.songId || `${song.songName}-${index}`)
        ),
        audioUrl: sanitizeAudioUrl(
          song.audioUrl,
          pickFallbackAudio(song.songId || `${song.songName}-${index}`)
        ),
      })),
    })
  } catch (error) {
    console.error('获取歌手详情失败:', error)
    applyFallbackArtist(numericId)
    ElMessage.warning('歌手信息暂不可用，已切换为展示内容')
  }
}

watch(
  () => route.params.id,
  () => {
    void fetchArtistDetail()
  },
  { immediate: true }
)

const formatBirth = (birth: string) => {
  if (!birth) return ''
  return new Date(birth).toLocaleDateString()
}

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement
  target.src = userAvatar
}
</script>

<template>
  <div class="container mx-auto flex h-full flex-1 flex-col px-5 py-10">
    <div class="flex flex-col items-center gap-8 lg:flex-row">
      <div class="h-48 w-48 overflow-hidden rounded-full bg-gray-200">
        <img
          :src="artistInfo?.avatar"
          :alt="artistInfo?.artistName"
          class="h-full w-full object-cover"
          @error="handleImageError"
        />
      </div>
      <div class="flex-1 text-center lg:text-left">
        <h1 class="text-3xl font-semibold text-foreground">
          {{ artistInfo?.artistName }}
        </h1>
        <div class="mt-4 space-y-2 text-sm text-muted-foreground">
          <p v-if="artistInfo?.birth">
            生日：{{ formatBirth(artistInfo.birth) }}
          </p>
          <p v-if="artistInfo?.area">地区：{{ artistInfo.area }}</p>
          <p v-if="artistInfo?.introduction" class="mt-2 line-clamp-4">
            简介：{{ artistInfo.introduction }}
          </p>
        </div>
      </div>
    </div>

    <div class="mt-12 flex flex-1 flex-col">
      <h2 class="mb-6 text-2xl font-semibold text-foreground">全部歌曲</h2>
      <div class="flex h-full w-full">
        <Table :data="artistInfo?.songs" />
      </div>
    </div>
  </div>
</template>
