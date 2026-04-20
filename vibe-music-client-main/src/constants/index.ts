/**
 * 喜欢状态常量
 */
export const LikeStatus = {
  NOT_LIKED: 0,
  LIKED: 1,
} as const

export type LikeStatusType = (typeof LikeStatus)[keyof typeof LikeStatus]

/**
 * 路由路径常量
 */
export const ROUTES = {
  HOME: '/',
  LIBRARY: '/library',
  LIKE: '/like',
  USER: '/user',
  ARTIST_PREFIX: '/artist/',
  PLAYLIST_PREFIX: '/playlist/',
} as const

/**
 * 需要登录才能访问的路由
 */
export const PROTECTED_ROUTES = [ROUTES.LIKE, ROUTES.USER] as const
