import type { CSSProperties } from 'vue'

const hashSeed = (seed: number | string) => {
  const text = String(seed)
  let hash = 0
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0
  }
  return hash
}

export const getCoverVariantStyle = (seed: number | string): CSSProperties => {
  const hash = hashSeed(seed)
  const hue = hash % 24
  const saturate = 1 + ((hash >> 3) % 8) * 0.03
  const contrast = 1 + ((hash >> 6) % 6) * 0.02
  const brightness = 0.96 + ((hash >> 9) % 5) * 0.02
  const scale = 1.02 + ((hash >> 12) % 4) * 0.01

  return {
    filter: `hue-rotate(${hue}deg) saturate(${saturate}) contrast(${contrast}) brightness(${brightness})`,
    transform: `scale(${scale})`,
    transformOrigin: 'center',
  }
}
