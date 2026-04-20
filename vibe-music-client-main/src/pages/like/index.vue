<script setup lang="ts">
import { getFavoriteSongs } from '@/api/system'
import type { Song } from '@/api/interface'
import Table from '@/components/Table.vue'
import { AudioStore } from '@/stores/modules/audio'
import { pickFallbackAudio, pickFallbackCover } from '@/utils/fallbackMedia'
import { sanitizeAudioUrl, sanitizeImageUrl } from '@/utils/media'
import { getCoverVariantStyle } from '@/utils/mediaVariant'
import { useRoute } from 'vue-router'

const route = useRoute()
const audui = AudioStore()
const { loadTrack, play } = useAudioPlayer()

const songs = ref<Song[]>([])
const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

const playlist = ref({
  name: '我喜欢的音乐',
  coverImgUrl: pickFallbackCover(0),
  trackCount: 0,
  tags: [],
})

interface PageResult {
  items: Song[]
  total: number
}

const buildFallbackSongs = () =>
  Array.from({ length: pageSize.value }, (_, index) => ({
    songId: 7000 + index,
    songName: [
      'Midnight Vibe',
      'Blue Commute',
      'After Rain',
      'Focus Loop',
      'Late Platform',
    ][index % 5],
    artistName: [
      'Vibe Music Lab',
      'Neon Drive',
      'Late Hour',
      'Quiet Syntax',
      'Night Echo',
    ][index % 5],
    album: [
      'Night Session',
      'Transit',
      'Weather Notes',
      'Work Mode',
      'Platform Lights',
    ][index % 5],
    duration: '210',
    coverUrl: pickFallbackCover(index),
    audioUrl: pickFallbackAudio(7000 + index),
    likeStatus: 1,
    releaseTime: '',
  }))

const getSongs = async () => {
  try {
    const res = await getFavoriteSongs({
      pageNum: currentPage.value,
      pageSize: pageSize.value,
      songName: searchKeyword.value,
      artistName: '',
      album: '',
    })

    if (res.code === 0 && res.data) {
      const pageData = res.data as PageResult
      songs.value = (
        pageData.items?.length ? pageData.items : buildFallbackSongs()
      ).map((song, index) => ({
        ...song,
        coverUrl: sanitizeImageUrl(
          song.coverUrl,
          pickFallbackCover(song.songId || `${song.songName}-${index}`)
        ),
        audioUrl: sanitizeAudioUrl(
          song.audioUrl,
          pickFallbackAudio(song.songId || `${song.songName}-${index}`)
        ),
      }))
      playlist.value.trackCount = pageData.total ?? songs.value.length
      playlist.value.coverImgUrl =
        songs.value[0]?.coverUrl || pickFallbackCover(0)
      return
    }
    throw new Error()
  } catch {
    songs.value = buildFallbackSongs()
    playlist.value.trackCount = songs.value.length
    playlist.value.coverImgUrl =
      songs.value[0]?.coverUrl || pickFallbackCover(0)
  }
}

const handleSearch = () => {
  currentPage.value = 1
  void getSongs()
}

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

watch(
  () => audui.currentPageSongs,
  (newSongs) => {
    if (newSongs && newSongs.some((song) => song.likeStatus === 0)) {
      void getSongs()
    }
  },
  { deep: true }
)

watch(
  () => route.path,
  (newPath) => {
    if (newPath === '/like') {
      void getSongs()
    }
  }
)

onMounted(() => {
  void getSongs()
})

const handleCoverError = (e: Event) => {
  const target = e.target as HTMLImageElement
  target.src = pickFallbackCover(0)
}

const resolvePlaylistVariant = computed(() =>
  getCoverVariantStyle(playlist.value.name || 'like-playlist')
)
</script>

<template>
  <div class="flex h-full flex-1 flex-col bg-background md:overflow-hidden">
    <div class="flex flex-col gap-6 p-6 md:flex-row">
      <div class="h-60 w-60 flex-shrink-0">
        <img
          :alt="playlist.name"
          class="h-full w-full rounded-lg object-cover shadow-lg"
          :src="playlist.coverImgUrl"
          :style="resolvePlaylistVariant"
          @error="handleCoverError"
        />
      </div>
      <div class="flex flex-1 flex-col justify-between">
        <div>
          <h1 class="mb-2 text-3xl font-bold">{{ playlist.name }}</h1>
          <div
            class="mb-4 ml-1 flex items-center gap-2 text-sm text-muted-foreground"
          >
            <span>{{ playlist.trackCount }} 首歌曲</span>
          </div>
          <div
            v-if="playlist.tags"
            class="flex items-center gap-2 text-sm text-muted-foreground"
          >
            <el-tag
              v-for="tag in playlist.tags"
              :key="tag"
              class="text-sm"
              effect="dark"
              >{{ tag }}</el-tag
            >
          </div>
        </div>
        <div class="mt-4 flex items-center justify-between">
          <button
            @click="handlePlayAll"
            class="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-8 text-sm font-medium text-white transition-colors hover:bg-primary/90"
          >
            <icon-solar:play-line-duotone />
            播放全部
          </button>

          <div class="relative">
            <icon-akar-icons:search
              class="absolute left-3 top-1/2 -translate-y-1/2 transform text-muted-foreground"
            />
            <input
              v-model="searchKeyword"
              @keyup.enter="handleSearch"
              class="flex h-10 w-56 rounded-lg border border-input bg-background px-3 py-2 pl-10 text-sm transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-0"
              placeholder="搜索歌曲"
            />
          </div>
        </div>
      </div>
    </div>
    <Table :data="songs" class="flex-1 md:overflow-x-hidden" />
    <nav class="mx-auto mt-3 flex w-full justify-center">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="playlist.trackCount"
        :page-sizes="[10, 20, 30, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="getSongs"
        @current-change="getSongs"
        class="mb-3"
      />
    </nav>
  </div>
</template>
