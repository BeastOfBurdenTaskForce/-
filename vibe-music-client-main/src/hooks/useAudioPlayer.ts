import { trackModel } from '@/stores/interface'
import { AudioStore } from '@/stores/modules/audio'
import { defaultSong } from '@/mock'
import { ElNotification } from 'element-plus'
import { PlayMode } from './interface'
import { urlV1 } from '@/api'
import { sanitizeImageUrl } from '@/utils/media'

interface AudioPlayer {
  isPlaying: Ref<boolean>
  currentTrack: ComputedRef<trackModel>
  currentTime: Ref<number>
  duration: Ref<number>
  volume: Ref<number>
  audioElement: Ref<HTMLAudioElement | null>
  play: () => Promise<void>
  pause: () => void
  nextTrack: () => Promise<void>
  prevTrack: () => Promise<void>
  seek: (time: number) => void
  togglePlayPause: () => Promise<void>
  setVolume: (volume: number) => void
  setPlayMode: (mode: PlayMode) => void
  loadTrack: () => Promise<void>
}

export const AudioPlayer = () => {
  const audioStore = AudioStore()
  const audioElement = ref<HTMLAudioElement | null>(null)
  const isPlaying = ref(false)
  const volume = ref()
  const playMode = ref<PlayMode>('order')
  const currentTrack = computed<trackModel>(
    () => audioStore.trackList[audioStore.currentSongIndex] || defaultSong
  )
  const currentTime = ref(0)
  const duration = ref(0)
  let loadSequence = 0

  const play = async () => {
    if (audioElement.value && currentTrack.value.url) {
      try {
        await audioElement.value.play()
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError')) {
          throw error
        }
        return
      }
      isPlaying.value = true
    }
  }

  const seek = (time: number) => {
    if (audioElement.value) {
      audioElement.value.currentTime = time
      currentTime.value = time
    }
  }

  const pause = () => {
    if (audioElement.value) {
      audioElement.value.pause()
      isPlaying.value = false
    }
  }

  const nextTrack = async () => {
    switch (playMode.value) {
      case 'loop':
      case 'order':
        audioStore.currentSongIndex =
          audioStore.currentSongIndex < audioStore.trackList.length - 1
            ? audioStore.currentSongIndex + 1
            : 0
        break
      case 'shuffle':
        audioStore.currentSongIndex = Math.floor(
          Math.random() * audioStore.trackList.length
        )
        break
      case 'single':
        if (audioElement.value) {
          audioElement.value.currentTime = 0
        }
        break
    }
    await loadTrack()
    await play()
  }

  const prevTrack = async () => {
    switch (playMode.value) {
      case 'loop':
      case 'order':
        audioStore.currentSongIndex =
          audioStore.currentSongIndex > 0
            ? audioStore.currentSongIndex - 1
            : audioStore.trackList.length - 1
        break
      case 'shuffle':
        audioStore.currentSongIndex = Math.floor(
          Math.random() * audioStore.trackList.length
        )
        break
      case 'single':
        if (audioElement.value) {
          audioElement.value.currentTime = 0
        }
        break
    }
    await loadTrack()
    await play()
  }

  const ensureValidTrackList = () => {
    audioStore.trackList = audioStore
      .sanitizeTrackList(audioStore.trackList)
      .map((track) => ({
        ...track,
        cover: sanitizeImageUrl(track.cover),
      }))
    if (audioStore.currentSongIndex >= audioStore.trackList.length) {
      audioStore.currentSongIndex = 0
    }
  }

  const loadTrack = async () => {
    const sequence = ++loadSequence
    await checkUrl()
    if (audioElement.value && currentTrack.value.url) {
      audioElement.value.pause()
      isPlaying.value = false
      audioElement.value.src = currentTrack.value.url
      audioElement.value.load()
      await new Promise<void>((resolve) => {
        const element = audioElement.value
        if (!element) {
          resolve()
          return
        }

        const cleanup = () => {
          element.removeEventListener('canplay', handleReady)
          element.removeEventListener('loadeddata', handleReady)
          element.removeEventListener('error', handleReady)
        }

        const handleReady = () => {
          cleanup()
          resolve()
        }

        element.addEventListener('canplay', handleReady, { once: true })
        element.addEventListener('loadeddata', handleReady, { once: true })
        element.addEventListener('error', handleReady, { once: true })
      })

      if (sequence !== loadSequence) {
        return
      }
    } else if (audioElement.value) {
      audioElement.value.pause()
      audioElement.value.src = ''
      isPlaying.value = false
    }
  }

  const checkUrl = async () => {
    ensureValidTrackList()
    if (!audioStore.trackList.length || !currentTrack.value.url) {
      return Promise.resolve()
    }

    if (!currentTrack.value.url) {
      const response = await urlV1(currentTrack.value.id)
      const url = response.data[0]?.url
      if (!url || audioStore.isInvalidAudioUrl(url)) {
        return Promise.resolve()
      }
      const trackIndex = audioStore.trackList.findIndex(
        (track: { id: any }) => track.id === currentTrack.value.id
      )
      if (trackIndex !== -1) {
        audioStore.trackList[trackIndex].url = url
      }
    }
    return Promise.resolve()
  }

  const updateTime = () => {
    if (audioElement.value) {
      currentTime.value = audioElement.value.currentTime
    }
  }

  const onLoadedMetadata = () => {
    if (audioElement.value) {
      duration.value = audioElement.value.duration
    }
  }

  const togglePlayPause = async () => {
    if (isPlaying.value) {
      pause()
    } else {
      await play()
    }
  }

  const setVolume = (newVolume: number) => {
    if (audioElement.value) {
      volume.value = newVolume
      audioStore.setAudioStore('volume', newVolume)
      audioElement.value.volume = newVolume / 100
    }
  }

  const setPlayMode = (mode: PlayMode) => {
    playMode.value = mode
    const modeText = {
      order: '顺序播放',
      shuffle: '随机播放',
      loop: '列表循环',
      single: '单曲循环',
    }
    ElNotification({
      title: '播放模式',
      message: `已切换为${modeText[mode]}`,
      type: 'success',
    })
  }

  onMounted(() => {
    ensureValidTrackList()
    audioElement.value = new Audio(currentTrack.value.url || '')
    volume.value = audioStore.volume || 50
    audioElement.value.volume = volume.value / 100
    audioElement.value.addEventListener('timeupdate', updateTime)
    audioElement.value.addEventListener('ended', nextTrack)
    audioElement.value.addEventListener('loadedmetadata', onLoadedMetadata)
  })

  onUnmounted(() => {
    if (audioElement.value) {
      audioElement.value.removeEventListener('timeupdate', updateTime)
      audioElement.value.removeEventListener('ended', nextTrack)
      audioElement.value.removeEventListener('loadedmetadata', onLoadedMetadata)
    }
  })

  return {
    isPlaying,
    currentTrack,
    currentTime,
    duration,
    volume,
    audioElement,
    play,
    pause,
    nextTrack,
    prevTrack,
    seek,
    togglePlayPause,
    setVolume,
    setPlayMode,
    loadTrack,
  }
}

export const useAudioPlayer = (): AudioPlayer => {
  const audioPlayer = inject<AudioPlayer>('audioPlayer')
  if (!audioPlayer) {
    throw new Error('useAudioPlayer must be used within a provider')
  }
  return audioPlayer
}
