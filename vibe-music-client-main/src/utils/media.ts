const MEDIA_FIELD_NAMES = new Set([
  'audioUrl',
  'avatar',
  'bannerUrl',
  'cover',
  'coverImgUrl',
  'coverUrl',
  'picUrl',
  'userAvatar',
])

const trimTrailingSlash = (value: string) => value.replace(/\/+$/, '')

export const getApiBaseUrl = () => {
  const rawBaseUrl =
    import.meta.env.VITE_APP_BASE_API?.trim() || 'http://localhost:8080'
  return trimTrailingSlash(rawBaseUrl)
}

export const getApiOrigin = () => {
  try {
    return new URL(getApiBaseUrl(), window.location.origin).origin
  } catch {
    return window.location.origin
  }
}

export const isLegacyMediaUrl = (value?: string | null) => {
  if (!value) {
    return true
  }

  const normalized = value.trim().toLowerCase()
  if (!normalized) {
    return true
  }

  return (
    normalized.includes('localhost:9000') ||
    normalized.includes('127.0.0.1:9000')
  )
}

const looksLikeMediaPath = (value: string) =>
  value.startsWith('/uploads/') ||
  value.startsWith('uploads/') ||
  value.startsWith('http://') ||
  value.startsWith('https://') ||
  value.startsWith('data:') ||
  value.startsWith('blob:')

export const resolveMediaUrl = (value?: string | null) => {
  if (!value) {
    return ''
  }

  const trimmedValue = value.trim()
  if (!trimmedValue) {
    return ''
  }

  if (trimmedValue.startsWith('data:') || trimmedValue.startsWith('blob:')) {
    return trimmedValue
  }

  try {
    return new URL(trimmedValue, `${getApiOrigin()}/`).toString()
  } catch {
    return trimmedValue
  }
}

export const sanitizeImageUrl = (value?: string | null, fallback = '') => {
  if (!value) {
    return fallback
  }

  if (isLegacyMediaUrl(value)) {
    return fallback
  }

  return resolveMediaUrl(value)
}

export const sanitizeAudioUrl = (value?: string | null, fallback = '') => {
  if (!value) {
    return fallback
  }

  if (isLegacyMediaUrl(value)) {
    return fallback
  }

  return resolveMediaUrl(value)
}

export const normalizeMediaPayload = <T>(payload: T, currentKey = ''): T => {
  if (typeof payload === 'string') {
    if (MEDIA_FIELD_NAMES.has(currentKey) || looksLikeMediaPath(payload)) {
      return resolveMediaUrl(payload) as T
    }
    return payload
  }

  if (Array.isArray(payload)) {
    return payload.map((item) => normalizeMediaPayload(item)) as T
  }

  if (payload && typeof payload === 'object') {
    return Object.fromEntries(
      Object.entries(payload).map(([key, value]) => [
        key,
        normalizeMediaPayload(value, key),
      ])
    ) as T
  }

  return payload
}
