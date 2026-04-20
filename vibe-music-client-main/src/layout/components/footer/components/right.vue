<script setup lang="ts">
import { Icon } from '@iconify/vue'
import Recently from './recently.vue'
import { usePlayMode } from '@/hooks/usePlayMode'

const { volume, setVolume } = useAudioPlayer()
const { currentMode, playModes, togglePlayMode } = usePlayMode()

const isMuted = computed(() => volume.value === 0)

const toggleVolume = () => {
  setVolume(isMuted.value ? 50 : 0)
}
</script>
<template>
  <div class="flex items-center pr-4">
    <div class="flex items-center mx-4">
      <el-tooltip :content="playModes[currentMode].tooltip" placement="top" effect="dark">
        <button class="btn-icon w-9 h-9" @click="togglePlayMode" :aria-label="playModes[currentMode].tooltip">
          <Icon :icon="playModes[currentMode].icon" class="w-full h-full" />
        </button>
      </el-tooltip>
    </div>
    <button @click="toggleVolume" class="btn-icon w-9 h-9" :aria-label="isMuted ? '取消静音' : '静音'">
      <Icon :icon="isMuted ? 'ic:round-volume-off' : 'ic:round-volume-up'" class="w-full h-full" />
    </button>
    <el-slider v-model="volume" :show-tooltip="false" @change="setVolume" class="!w-24 mr-4" size="small" :max="100" aria-label="音量" />
    <Recently />
  </div>
</template>
<style lang="scss">
.el-slider__button-wrapper {
  display: none !important;
}
</style>
