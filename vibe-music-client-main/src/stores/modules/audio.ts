import { defineStore } from 'pinia'
import piniaPersistConfig from '@/stores/helper/persist'
import { trackListData } from '@/mock'
import { AudioState, trackModel } from '@/stores/interface'
import { Song } from '@/api/interface'
import { sanitizeImageUrl } from '@/utils/media'

export const AudioStore = defineStore({
  id: 'AudioStore',
  state: (): AudioState => ({
    trackList: trackListData,
    currentSongIndex: 0,
    volume: 50,
    quality: 'exhigh',
    currentPageSongs: [],
  }),
  actions: {
    isInvalidAudioUrl(url?: string) {
      if (!url) {
        return false
      }
      const normalized = url.trim().toLowerCase()
      return normalized.includes('localhost:9000/') || normalized.includes('127.0.0.1:9000/')
    },
    normalizeTrack(track: trackModel) {
      return {
        ...track,
        cover: sanitizeImageUrl(track.cover),
      }
    },
    sanitizeTrackList(tracks: trackModel[]) {
      return tracks
        .filter((track) => !this.isInvalidAudioUrl(track.url))
        .map((track) => this.normalizeTrack(track))
    },
    setAudioStore<T extends keyof AudioState>(key: T, value: AudioState[T]) {
      if (key === 'trackList' && Array.isArray(value)) {
        this[key] = this.sanitizeTrackList(value as trackModel[]) as AudioState[T]
        if (this.currentSongIndex >= this.trackList.length) {
          this.currentSongIndex = Math.max(this.trackList.length - 1, 0)
        }
        return
      }
      this[key] = value
    },
    addTracks(newTracks: trackModel | trackModel[]) {
      const existingIds = new Set(this.trackList.map((track: { id: any }) => track.id))
      const tracksToAdd = Array.isArray(newTracks) ? newTracks : [newTracks]
      for (const track of tracksToAdd) {
        if (this.isInvalidAudioUrl(track.url)) {
          continue
        }
        const normalizedTrack = this.normalizeTrack(track)
        if (existingIds.has(track.id)) {
          this.currentSongIndex = this.trackList.findIndex(
            (existingTrack: { id: string }) => existingTrack.id === track.id
          )
          break
        } else {
          this.trackList.push(normalizedTrack)
          this.currentSongIndex = this.trackList.length - 1
        }
      }
    },
    deleteTrack(id: number | string) {
      this.trackList = this.trackList.filter(
        (track: { id: string | number }) => track.id !== id
      )
      if (this.currentSongIndex >= this.trackList.length) {
        this.currentSongIndex = Math.max(this.trackList.length - 1, 0)
      }
    },
    setCurrentPageSongs(songs: Song[]) {
      this.currentPageSongs = songs
    },
  },
  persist: piniaPersistConfig('AudioStore'),
})
