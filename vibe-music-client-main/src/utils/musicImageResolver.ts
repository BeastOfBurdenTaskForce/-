const artworkCache = new Map<string, string>()

const upscaleArtwork = (url: string) =>
  url.replace(/\/\d+x\d+bb\./, '/600x600bb.')

const searchItunes = async (term: string, entity: 'song' | 'musicArtist') => {
  const cacheKey = `${entity}:${term.trim().toLowerCase()}`
  if (!term.trim()) {
    return ''
  }
  if (artworkCache.has(cacheKey)) {
    return artworkCache.get(cacheKey) || ''
  }

  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=${entity}&limit=1`
    const response = await fetch(url)
    const data = await response.json()
    const result = Array.isArray(data.results) ? data.results[0] : null
    const artwork =
      upscaleArtwork(result?.artworkUrl100 || result?.artworkUrl60 || result?.artworkUrl30 || '')
    artworkCache.set(cacheKey, artwork)
    return artwork
  } catch (error) {
    console.error('Failed to resolve iTunes artwork:', error)
    artworkCache.set(cacheKey, '')
    return ''
  }
}

export const resolveSongArtwork = async (songName: string, artistName = '') =>
  searchItunes(`${songName} ${artistName}`.trim(), 'song')

export const resolveArtistArtwork = async (artistName: string) => {
  const direct = await searchItunes(artistName, 'song')
  if (direct) {
    return direct
  }
  return searchItunes(artistName, 'musicArtist')
}
