import coverImg from '@/assets/cover.png'

/**
 * 图片加载失败时的通用处理hook
 * @param fallbackImage 可选的自定义fallback图片
 * @returns handleImageError 函数，用于绑定到img的@error事件
 */
export function useImageFallback(fallbackImage: string = coverImg) {
  const handleImageError = (e: Event) => {
    const target = e.target as HTMLImageElement
    target.src = fallbackImage
  }

  return {
    handleImageError,
    fallbackImage,
  }
}
