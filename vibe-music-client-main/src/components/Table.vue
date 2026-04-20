<script setup lang="ts">
defineOptions({
  name: 'SongTable',
})

import type { Song } from '@/api/interface'
import { PropType, watch } from 'vue'
import { formatMillisecondsToTime } from '@/utils'
import defaultAlbum from '@/assets/default_album.jpg'
import { cancelCollectSong, collectSong } from '@/api/system'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/modules/auth'
import { UserStore } from '@/stores/modules/user'
import { pickFallbackAudio, pickFallbackCover } from '@/utils/fallbackMedia'
import { sanitizeAudioUrl, sanitizeImageUrl } from '@/utils/media'
import { getCoverVariantStyle } from '@/utils/mediaVariant'

const audio = AudioStore()
const authStore = useAuthStore()
const userStore = UserStore()
const { loadTrack, play } = useAudioPlayer()

const props = defineProps({
  data: {
    type: Array as PropType<Song[]>,
    default: () => [],
  },
})

watch(
  () => props.data,
  (newData) => {
    audio.setCurrentPageSongs(newData)
  },
  { immediate: true }
)

const resolveSongSeed = (song: Song, index: number) =>
  song.songId || song.songName || `${song.artistName}-${index}`

const resolveCover = (song: Song, index: number) =>
  sanitizeImageUrl(
    song.coverUrl,
    pickFallbackCover(resolveSongSeed(song, index)) || defaultAlbum
  )

const convertToTrackModel = (song: Song, index: number) => {
  if (!song.songId || !song.songName) {
    return null
  }
  return {
    id: song.songId.toString(),
    title: song.songName,
    artist: song.artistName,
    album: song.album,
    cover: resolveCover(song, index),
    url: sanitizeAudioUrl(
      song.audioUrl,
      pickFallbackAudio(resolveSongSeed(song, index))
    ),
    duration: Number(song.duration) || 0,
    likeStatus: song.likeStatus || 0,
  }
}

const handlePlay = async (row: Song) => {
  const allTracks = props.data
    .map((song, index) => convertToTrackModel(song, index))
    .filter(Boolean)

  const selectedIndex = props.data.findIndex(
    (song) => song.songId === row.songId
  )
  audio.setAudioStore('trackList', allTracks)
  audio.setAudioStore('currentSongIndex', selectedIndex)
  await loadTrack()
  play()
}

const updateAllSongLikeStatus = (songId: number, status: number) => {
  audio.trackList.forEach((track) => {
    if (Number(track.id) === songId) {
      track.likeStatus = status
    }
  })

  if (audio.currentPageSongs) {
    audio.currentPageSongs.forEach((song) => {
      if (song.songId === songId) {
        song.likeStatus = status
      }
    })
  }

  const song = props.data.find((item) => item.songId === songId)
  if (song) {
    song.likeStatus = status
  }
}

const handleLike = async (row: Song, e: Event) => {
  e.stopPropagation()

  if (!userStore.isLoggedIn) {
    ElMessage.warning('Please log in first')
    authStore.openAuthDialog()
    return
  }

  try {
    if (row.likeStatus === 0) {
      const res = await collectSong(row.songId)
      if (res.code === 0) {
        updateAllSongLikeStatus(row.songId, 1)
        ElMessage.success('Added to favorites')
      } else {
        ElMessage.error(res.message || 'Add favorite failed')
      }
    } else {
      const res = await cancelCollectSong(row.songId)
      if (res.code === 0) {
        updateAllSongLikeStatus(row.songId, 0)
        ElMessage.success('Removed from favorites')
      } else {
        ElMessage.error(res.message || 'Remove favorite failed')
      }
    }
  } catch (error: any) {
    ElMessage.error(error.message || 'Action failed')
  }
}

const downLoadMusic = (row: Song, e: Event) => {
  e.stopPropagation()
  const link = document.createElement('a')
  link.href = sanitizeAudioUrl(
    row.audioUrl,
    pickFallbackAudio(resolveSongSeed(row, 0))
  )
  link.setAttribute('download', `${row.songName} - ${row.artistName}`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const isCurrentPlaying = (songId: number) => {
  const currentTrack = audio.trackList[audio.currentSongIndex]
  return currentTrack && Number(currentTrack.id) === songId
}

const handleCoverError = (e: Event, index: number) => {
  const target = e.target as HTMLImageElement
  target.src = pickFallbackCover(index) || defaultAlbum
}

const resolveCoverVariant = (song: Song, index: number) =>
  getCoverVariantStyle(song.songId || `${song.songName}-${index}`)
</script>

<template>
  <el-table
    :data="data"
    style="
      --el-table-border: none;
      --el-table-border-color: transparent;
      --el-table-tr-bg-color: transparent;
      --el-table-header-bg-color: transparent;
      --el-table-row-hover-bg-color: transparent;
    "
    class="song-table"
  >
    <el-table-column>
      <template #header>
        <div class="table-header-row">
          <div>Track</div>
          <div></div>
          <div>Artist</div>
          <div>Album</div>
          <div>Like</div>
          <div>Time</div>
          <div>Save</div>
        </div>
      </template>
      <template #default="{ row, $index }">
        <div
          class="table-song-row group"
          :class="{
            'table-song-row-active': isCurrentPlaying(row.songId),
          }"
          @click="handlePlay(row)"
        >
          <div class="song-cover-wrap">
            <el-image
              :src="resolveCover(row, $index)"
              fit="cover"
              lazy
              :alt="row.songName"
              class="song-cover-image"
              :style="resolveCoverVariant(row, $index)"
            >
              <template #error>
                <img
                  :src="pickFallbackCover($index)"
                  :alt="row.songName"
                  class="song-cover-image object-cover"
                  :style="resolveCoverVariant(row, $index)"
                  @error="handleCoverError($event, $index)"
                />
              </template>
            </el-image>
            <div class="song-play-overlay">
              <icon-tabler:player-play-filled class="text-lg" />
            </div>
          </div>

          <div class="song-title-block">
            <strong>{{ row.songName }}</strong>
          </div>

          <div class="song-meta-text">{{ row.artistName }}</div>
          <div class="song-meta-text">{{ row.album }}</div>

          <div class="song-action-cell">
            <el-button text circle @click="handleLike(row, $event)">
              <icon-mdi:cards-heart-outline
                v-if="!userStore.isLoggedIn || row.likeStatus === 0"
                class="text-lg"
              />
              <icon-mdi:cards-heart v-else class="text-lg text-red-500" />
            </el-button>
          </div>

          <div class="song-time-cell">
            {{ formatMillisecondsToTime(Number(row.duration) * 1000) }}
          </div>

          <div class="song-action-cell">
            <el-button text circle @click.stop="downLoadMusic(row, $event)">
              <icon-material-symbols:download class="text-lg" />
            </el-button>
          </div>
        </div>
      </template>
    </el-table-column>
  </el-table>
</template>

<style scoped>
.song-table {
  height: 100%;
  border-radius: 24px;
}

.table-header-row,
.table-song-row {
  display: grid;
  grid-template-columns: 84px minmax(0, 2.4fr) minmax(0, 1.5fr) minmax(0, 1.5fr) 76px 92px 76px;
  align-items: center;
  gap: 16px;
}

.table-header-row {
  padding: 10px 18px 16px;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.table-song-row {
  margin: 6px 0;
  padding: 14px 18px;
  border-radius: 22px;
  border: 1px solid transparent;
  background: rgba(255, 255, 255, 0.74);
  transition:
    transform 0.24s ease,
    box-shadow 0.24s ease,
    border-color 0.24s ease,
    background-color 0.24s ease;
}

.table-song-row:hover,
.table-song-row-active {
  transform: translateY(-1px);
  background: rgba(255, 255, 255, 0.96);
  border-color: rgba(37, 99, 235, 0.18);
  box-shadow: 0 18px 36px rgba(15, 23, 42, 0.08);
}

.song-cover-wrap {
  position: relative;
  width: 68px;
  height: 68px;
  border-radius: 20px;
  overflow: hidden;
}

.song-cover-image {
  width: 68px;
  height: 68px;
  border-radius: 20px;
}

.song-play-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: rgba(15, 23, 42, 0.42);
  opacity: 0;
  transition: opacity 0.24s ease;
}

.table-song-row:hover .song-play-overlay,
.table-song-row-active .song-play-overlay {
  opacity: 1;
}

.song-title-block,
.song-meta-text {
  min-width: 0;
}

.song-title-block strong,
.song-meta-text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.song-title-block strong {
  color: #0f172a;
  font-size: 15px;
}

.song-meta-text,
.song-time-cell {
  color: #64748b;
  font-size: 14px;
}

.song-action-cell {
  display: flex;
  align-items: center;
}

:deep(.el-table__row) {
  background: transparent !important;
}

:deep(.el-table__row:hover) td {
  background: transparent !important;
}

:deep(.el-table__cell) {
  padding: 0 !important;
}

@media (max-width: 1100px) {
  .table-header-row,
  .table-song-row {
    grid-template-columns: 84px minmax(0, 2fr) minmax(0, 1.4fr) minmax(0, 1.2fr) 76px 92px;
  }

  .table-header-row > :last-child,
  .table-song-row > :last-child {
    display: none;
  }
}

@media (max-width: 820px) {
  .table-header-row,
  .table-song-row {
    grid-template-columns: 84px minmax(0, 1.8fr) minmax(0, 1.2fr) 76px 92px;
  }

  .table-header-row > :nth-child(4),
  .table-song-row > :nth-child(4) {
    display: none;
  }
}
</style>
