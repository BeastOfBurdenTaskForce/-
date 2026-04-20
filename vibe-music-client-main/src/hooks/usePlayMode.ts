import { useAudioPlayer } from './useAudioPlayer'

export type PlayModeType = 'order' | 'shuffle' | 'loop' | 'single'

interface PlayModeConfig {
  icon: string
  next: PlayModeType
  tooltip: string
}

export const PLAY_MODES: Record<PlayModeType, PlayModeConfig> = {
  order: {
    icon: 'ri:order-play-line',
    next: 'shuffle',
    tooltip: '顺序播放',
  },
  shuffle: {
    icon: 'ri:shuffle-line',
    next: 'loop',
    tooltip: '随机播放',
  },
  loop: {
    icon: 'ri:repeat-2-line',
    next: 'single',
    tooltip: '列表循环',
  },
  single: {
    icon: 'ri:repeat-one-line',
    next: 'order',
    tooltip: '单曲循环',
  },
} as const

/**
 * 播放模式管理hook
 * 提供统一的播放模式切换逻辑
 */
export function usePlayMode() {
  const { setPlayMode } = useAudioPlayer()
  const currentMode = ref<PlayModeType>('order')

  const currentModeConfig = computed(() => PLAY_MODES[currentMode.value])

  const togglePlayMode = () => {
    const nextMode = PLAY_MODES[currentMode.value].next
    currentMode.value = nextMode
    setPlayMode(nextMode)
  }

  const setMode = (mode: PlayModeType) => {
    currentMode.value = mode
    setPlayMode(mode)
  }

  return {
    currentMode,
    currentModeConfig,
    playModes: PLAY_MODES,
    togglePlayMode,
    setMode,
  }
}
