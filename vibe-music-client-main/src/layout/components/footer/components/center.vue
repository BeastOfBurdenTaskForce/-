<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { formatTime } from '@/utils'
import { UserStore } from '@/stores/modules/user'
import { AudioStore } from '@/stores/modules/audio'
import { collectSong, cancelCollectSong } from '@/api/system'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/modules/auth'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useLibraryStore } from '@/stores/modules/library'
import { useArtistStore } from '@/stores/modules/artist'
import { usePlaylistStore } from '@/stores/modules/playlist'
import { LikeStatus, ROUTES } from '@/constants'

const userStore = UserStore()
const authStore = useAuthStore()
const audioStore = AudioStore()
const route = useRoute()
const libraryStore = useLibraryStore()

const {
  isPlaying,
  currentTime,
  duration,
  nextTrack,
  prevTrack,
  togglePlayPause,
  seek,
} = useAudioPlayer()

const currentSongLikeStatus = computed(() => {
  const currentTrack = audioStore.trackList[audioStore.currentSongIndex]
  return currentTrack?.likeStatus ?? LikeStatus.NOT_LIKED
})

const updateAllSongLikeStatus = (songId: number, status: number) => {
  audioStore.trackList.forEach(track => {
    if (Number(track.id) === songId) {
      track.likeStatus = status
    }
  })

  if (audioStore.currentPageSongs) {
    audioStore.currentPageSongs.forEach(song => {
      if (song.songId === songId) {
        song.likeStatus = status
      }
    })
  }

  if (route.path === ROUTES.LIBRARY && libraryStore.tableData?.items) {
    const song = libraryStore.tableData.items.find(song => song.songId === songId)
    if (song) {
      song.likeStatus = status
    }
  }

  // 鏇存柊姝屾墜璇︽儏椤电殑鏁版嵁
  if (route.path.startsWith(ROUTES.ARTIST_PREFIX)) {
    const artistStore = useArtistStore()
    if (artistStore.artistInfo?.songs) {
      const song = artistStore.artistInfo.songs.find(song => song.songId === songId)
      if (song) {
        song.likeStatus = status
      }
    }
  }

  // 鏇存柊姝屽崟璇︽儏椤电殑鏁版嵁
  if (route.path.startsWith(ROUTES.PLAYLIST_PREFIX)) {
    const playlistStore = usePlaylistStore()
    if (playlistStore.songs) {
      const song = playlistStore.songs.find(song => song.songId === songId)
      if (song) {
        song.likeStatus = status
      }
    }
  }
}

// 澶勭悊鍠滄/鍙栨秷鍠滄
const handleLike = async () => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('璇峰厛鐧诲綍')
    authStore.openAuthDialog()
    return
  }

  const currentTrack = audioStore.trackList[audioStore.currentSongIndex]
  if (!currentTrack) return

  try {
    const songId = Number(currentTrack.id)
    if (currentSongLikeStatus.value === LikeStatus.NOT_LIKED) {
      // 鏀惰棌姝屾洸
      const res = await collectSong(songId)
      if (res.code === 0) {
        updateAllSongLikeStatus(songId, LikeStatus.LIKED)
        ElMessage.success('Added to favorites')
      } else {
        ElMessage.error(res.message || 'Add favorite failed')
      }
    } else {
      const res = await cancelCollectSong(songId)
      if (res.code === 0) {
        updateAllSongLikeStatus(songId, LikeStatus.NOT_LIKED)
        ElMessage.success('Removed from favorites')
      } else {
        ElMessage.error(res.message || 'Remove favorite failed')
      }
    }
  } catch (error: any) {
    ElMessage.error(error.message || '鎿嶄綔澶辫触')
  }
}
</script>

<template>
  <div class="flex items-center flex-1">
    <div class="flex items-center mr-2">
      <button @click="prevTrack" class="btn-icon" aria-label="Previous track">
        <icon-solar:skip-previous-bold class="text-lg" />
      </button>
      <button @click="togglePlayPause" class="btn-icon" :aria-label="isPlaying ? '鏆傚仠' : '鎾斁'">
        <Icon
          :icon="
            isPlaying ? 'ic:round-pause-circle' : 'material-symbols:play-circle'
          "
          class="text-5xl"
          :color="'#2a68fa'"
        />
      </button>
      <button @click="nextTrack" class="btn-icon" aria-label="Next track">
        <icon-solar:skip-previous-bold class="transform scale-x-[-1] text-lg" />
      </button>
      <button class="btn-icon" @click="handleLike" :aria-label="currentSongLikeStatus === LikeStatus.LIKED ? '鍙栨秷鍠滄' : '鍠滄'">
        <icon-mdi:cards-heart-outline v-if="currentSongLikeStatus === LikeStatus.NOT_LIKED" class="text-lg" />
        <icon-mdi:cards-heart v-else class="text-lg text-red-500" />
      </button>
    </div>
    <div class="w-full flex items-center space-x-2">
      <el-slider
        v-model="currentTime"
        :step="1"
        :show-tooltip="false"
        @change="seek"
        :max="duration"
        class="w-full"
        size="small"
      />
      <span class="text-xs">{{ formatTime(currentTime) }}</span>
      <span> / </span>
      <span class="text-xs">{{ formatTime(duration) }}</span>
    </div>
  </div>
</template>

