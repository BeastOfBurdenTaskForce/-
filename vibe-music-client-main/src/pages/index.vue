<script setup lang="ts">
import coverImg from '@/assets/cover.png'
import {
  getBanner,
  getRecommendedPlaylists,
  getRecommendedSongs,
} from '@/api/system'
import { UserStore } from '@/stores/modules/user'
import { pickFallbackAudio, pickFallbackCover } from '@/utils/fallbackMedia'
import {
  resolveMediaUrl,
  sanitizeAudioUrl,
  sanitizeImageUrl,
} from '@/utils/media'
import { getCoverVariantStyle } from '@/utils/mediaVariant'
import { formatTime } from '@/utils'

const router = useRouter()
const audio = AudioStore()
const user = UserStore()
const { loadTrack, play } = useAudioPlayer()

interface BannerItem {
  bannerId: number
  bannerUrl: string
}

interface PlaylistCard {
  playlistId: number
  title: string
  coverUrl: string
  subtitle: string
}

interface SongCard {
  id: number
  name: string
  artists: { name: string }[]
  album: { name: string; picUrl: string }
  duration: number
  audioUrl: string
  likeStatus: number
}

const fallbackBanners: BannerItem[] = [
  {
    bannerId: 1,
    bannerUrl: pickFallbackCover('home-banner-1'),
  },
  {
    bannerId: 2,
    bannerUrl: pickFallbackCover('home-banner-2'),
  },
  {
    bannerId: 3,
    bannerUrl: pickFallbackCover('home-banner-3'),
  },
]

const localPlaylistCovers = [
  resolveMediaUrl(
    '/uploads/songCovers/031bbf32-d04f-4df2-b382-67cd94e88bbc-再见理想-Beyond-qq.webp'
  ),
  resolveMediaUrl(
    '/uploads/songCovers/0550c7b9-664a-4933-bb70-3147e7a8da79-摩天动物园-G.E.M.邓紫棋-qq.webp'
  ),
  resolveMediaUrl(
    '/uploads/songCovers/057bb41d-3688-4e63-bc40-4c9e97f5c018-像风一样-薛之谦-kugou.webp'
  ),
  resolveMediaUrl(
    '/uploads/songCovers/0bfb8741-551f-4690-bad8-88b41b312f1f-吻别-张学友-qq.webp'
  ),
]

const resolveRecommendedPlaylistCover = (
  coverUrl?: string | null,
  seed: string | number = 0
) => {
  const resolvedCover = sanitizeImageUrl(coverUrl, '')
  if (resolvedCover && !isDemoHomepageMedia(resolvedCover)) {
    return resolvedCover
  }

  return pickLocalPlaylistImage(seed)
}

const demoHomepageMediaUrls = new Set([
  resolveMediaUrl('/uploads/banners/banner-focus.svg'),
  resolveMediaUrl('/uploads/banners/banner-night.svg'),
  resolveMediaUrl('/uploads/playlists/playlist-focus.svg'),
  resolveMediaUrl('/uploads/playlists/playlist-night.svg'),
])

const isDemoHomepageMedia = (value?: string | null) => {
  const resolved = sanitizeImageUrl(value, '')
  return !!resolved && demoHomepageMediaUrls.has(resolved)
}

const homepagePlaylistFallbackImages = [
  ...localPlaylistCovers,
  pickFallbackCover('home-playlist-5'),
  pickFallbackCover('home-playlist-6'),
  pickFallbackCover('home-playlist-7'),
  pickFallbackCover('home-playlist-8'),
  pickFallbackCover('home-playlist-9'),
  pickFallbackCover('home-playlist-10'),
  pickFallbackCover('home-playlist-11'),
  pickFallbackCover('home-playlist-12'),
]

const pickLocalPlaylistImage = (seed: string | number = 0) => {
  const index =
    Math.abs(
      String(seed)
        .split('')
        .reduce((total, char) => total + char.charCodeAt(0), 0)
    ) % homepagePlaylistFallbackImages.length

  return homepagePlaylistFallbackImages[index]
}

const resolveHomepagePlaylistCover = (
  coverUrl?: string | null,
  seed: string | number = 0
) => {
  const resolvedCover = sanitizeImageUrl(coverUrl, '')
  if (resolvedCover && !isDemoHomepageMedia(resolvedCover)) {
    return resolvedCover
  }

  return pickLocalPlaylistImage(seed)
}

const resolveHomepageBannerCover = (
  bannerUrl?: string | null,
  seed: string | number = 0
) => {
  const resolvedBanner = sanitizeImageUrl(bannerUrl, '')
  if (resolvedBanner && !isDemoHomepageMedia(resolvedBanner)) {
    return resolvedBanner
  }

  return pickFallbackCover(`home-banner-${seed}`)
}

const fallbackPlaylists: PlaylistCard[] = [
  {
    playlistId: 101,
    title: '凌晨耳机时刻',
    coverUrl: resolveHomepagePlaylistCover(undefined, 101),
    subtitle: '低照度、安静、适合深夜循环播放',
  },
  {
    playlistId: 102,
    title: '城市通勤节拍',
    coverUrl: resolveHomepagePlaylistCover(undefined, 102),
    subtitle: '地铁、开车、提神和律动一起到位',
  },
  {
    playlistId: 103,
    title: '雨天玻璃窗',
    coverUrl: resolveHomepagePlaylistCover(undefined, 103),
    subtitle: '轻柔、治愈、带一点潮湿空气感',
  },
  {
    playlistId: 104,
    title: '专注工作流',
    coverUrl: resolveHomepagePlaylistCover(undefined, 104),
    subtitle: '稳定节奏、少打扰、适合长时间专注',
  },
  {
    playlistId: 105,
    title: '晚风 City Pop',
    coverUrl: resolveHomepagePlaylistCover(undefined, 105),
    subtitle: '轻盈复古、都市夜色、氛围感拉满',
  },
  {
    playlistId: 106,
    title: '独处房间',
    coverUrl: resolveHomepagePlaylistCover(undefined, 106),
    subtitle: '安静、不失温度、适合一个人发呆',
  },
  {
    playlistId: 107,
    title: '清晨第一首',
    coverUrl: resolveHomepagePlaylistCover(undefined, 107),
    subtitle: '干净明亮、慢慢唤醒今天的状态',
  },
]

const fallbackSongs: SongCard[] = [
  {
    id: 201,
    name: 'Midnight Vibe',
    artists: [{ name: 'Vibe Music Lab' }],
    album: { name: 'Night Session', picUrl: pickFallbackCover(201) },
    duration: 214000,
    audioUrl: pickFallbackAudio(201),
    likeStatus: 0,
  },
  {
    id: 202,
    name: 'Blue Commute',
    artists: [{ name: 'Neon Drive' }],
    album: { name: 'Transit', picUrl: pickFallbackCover(202) },
    duration: 198000,
    audioUrl: pickFallbackAudio(202),
    likeStatus: 0,
  },
  {
    id: 203,
    name: 'Window Rain',
    artists: [{ name: 'Late Hour' }],
    album: { name: 'Weather Notes', picUrl: pickFallbackCover(203) },
    duration: 236000,
    audioUrl: pickFallbackAudio(203),
    likeStatus: 0,
  },
  {
    id: 204,
    name: 'Focus Loop',
    artists: [{ name: 'Quiet Syntax' }],
    album: { name: 'Work Mode', picUrl: pickFallbackCover(204) },
    duration: 221000,
    audioUrl: pickFallbackAudio(204),
    likeStatus: 0,
  },
]

const bannerList = ref<BannerItem[]>([...fallbackBanners])
const recommendedPlaylist = ref<PlaylistCard[]>([...fallbackPlaylists])
const recommendedSongList = ref<SongCard[]>([...fallbackSongs])

const notifyError = () => {}

const refreshBannerFallbacks = () => {
  bannerList.value = [...fallbackBanners]
}

const dedupeBannerItems = (items: BannerItem[]) => {
  const seenBannerUrls = new Set<string>()

  return items.filter((item) => {
    if (!item.bannerUrl || seenBannerUrls.has(item.bannerUrl)) {
      return false
    }

    seenBannerUrls.add(item.bannerUrl)
    return true
  })
}

watch(
  () => user.isLoggedIn,
  (newVal) => {
    if (newVal) void getRecommendedData()
  }
)

const fetchBannerData = async () => {
  try {
    const result = await getBanner()
    if (
      result.code === 0 &&
      Array.isArray(result.data) &&
      result.data.length > 0
    ) {
      const normalizedBanners = dedupeBannerItems(
        result.data.map((item) => ({
          bannerId: item.bannerId,
          bannerUrl: resolveHomepageBannerCover(
            item.bannerUrl,
            item.bannerId || item.playlistId || item.bannerUrl
          ),
        }))
      )

      if (normalizedBanners.length > 0) {
        bannerList.value = normalizedBanners
        return
      }
    }
  } catch {
    notifyError()
  }
  refreshBannerFallbacks()
}

const handleRefreshSongs = async () => {
  try {
    const result = await getRecommendedSongs()
    if (
      result.code === 0 &&
      Array.isArray(result.data) &&
      result.data.length > 0
    ) {
      recommendedSongList.value = result.data.map((item, index) => ({
        id: item.songId,
        name: item.songName,
        artists: [{ name: item.artistName }],
        album: {
          name: item.album,
          picUrl: sanitizeImageUrl(
            item.coverUrl,
            pickFallbackCover(item.songId || item.songName || index)
          ),
        },
        duration: item.duration,
        audioUrl: sanitizeAudioUrl(
          item.audioUrl,
          pickFallbackAudio(item.songId || item.songName || index)
        ),
        likeStatus: item.likeStatus || 0,
      }))
      return
    }
  } catch (error) {
    console.error('Error fetching songs:', error)
    notifyError()
  }
  recommendedSongList.value = [...fallbackSongs]
}

const getRecommendedData = async () => {
  try {
    const playlistResult = await getRecommendedPlaylists()
    if (
      playlistResult.code === 0 &&
      Array.isArray(playlistResult.data) &&
      playlistResult.data.length > 0
    ) {
      recommendedPlaylist.value = playlistResult.data.map((item, index) => ({
        playlistId: item.playlistId,
        title: item.title,
        coverUrl: resolveRecommendedPlaylistCover(
          item.coverUrl,
          item.playlistId || item.title || index
        ),
        subtitle: fallbackPlaylists[index % fallbackPlaylists.length].subtitle,
      }))
    } else {
      recommendedPlaylist.value = [...fallbackPlaylists]
    }
  } catch (error) {
    console.error('Error fetching playlists:', error)
    recommendedPlaylist.value = [...fallbackPlaylists]
    notifyError()
  }

  refreshBannerFallbacks()
  await handleRefreshSongs()
}

onMounted(() => {
  void fetchBannerData()
  void getRecommendedData()
})

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement
  target.src = coverImg
}

const convertToTrackModel = (song: SongCard) => ({
  id: song.id.toString(),
  title: song.name,
  artist: song.artists.map((artist) => artist.name).join(', '),
  album: song.album.name,
  cover: sanitizeImageUrl(
    song.album.picUrl,
    pickFallbackCover(song.id || song.name)
  ),
  url: sanitizeAudioUrl(song.audioUrl, pickFallbackAudio(song.id || song.name)),
  duration: song.duration,
  likeStatus: song.likeStatus || 0,
})

const handlePlayClick = async (row: SongCard) => {
  const allTracks = recommendedSongList.value.map((song) =>
    convertToTrackModel(song)
  )
  const selectedIndex = recommendedSongList.value.findIndex(
    (song) => song.id === row.id
  )
  audio.setAudioStore('trackList', allTracks)
  audio.setAudioStore('currentSongIndex', selectedIndex)
  await loadTrack()
  play()
}

const openAiAssistant = () => {
  const trigger =
    document.querySelector<HTMLButtonElement>('.assistant-trigger')
  trigger?.click()
}

const isCurrentPlaying = (songId: number) => {
  const currentTrack = audio.trackList[audio.currentSongIndex]
  return currentTrack && Number(currentTrack.id) === songId
}

const heroPlaylists = computed(() => recommendedPlaylist.value.slice(0, 3))

const heroLeadPlaylist = computed(
  () => heroPlaylists.value[0] || fallbackPlaylists[0]
)

const heroSidePlaylists = computed(() => heroPlaylists.value.slice(1, 3))

const visiblePlaylists = computed(() => recommendedPlaylist.value.slice(0, 6))

const visibleSongs = computed(() => recommendedSongList.value.slice(0, 4))

const featuredSong = computed(() => visibleSongs.value[0] || fallbackSongs[0])

const resolveSongVariant = (song: SongCard, index: number) =>
  getCoverVariantStyle(song.id || `${song.name}-${index}`)

const heroTitle =
  '\u8ba9\u63a8\u8350\u3001\u64ad\u653e\u548c\u641c\u7d22\u56de\u5230\u4e00\u4e2a\u66f4\u987a\u624b\u7684\u9996\u9875\u91cc\u3002'

const heroDescription =
  '\u5728\u8fd9\u91cc\u5148\u770b\u5230\u4eca\u65e5\u63a8\u8350\u6b4c\u5355\u3001\u5e38\u542c\u6b4c\u66f2\u548c\u5feb\u6377\u5165\u53e3\uff0c\u518d\u7ee7\u7eed\u8fdb\u5165\u6b4c\u5355\u3001\u66f2\u5e93\u4e0e\u64ad\u653e\u9875\u3002\u9996\u9875\u4fdd\u6301\u8f7b\u4e00\u70b9\uff0c\u8ba9\u4f60\u66f4\u5feb\u627e\u5230\u60f3\u542c\u7684\u5185\u5bb9\u3002'
</script>

<template>
  <div class="home-shell">
    <section class="hero-banner-panel glass-panel reveal-up">
      <el-carousel :interval="4000" height="360px">
        <el-carousel-item v-for="item in bannerList" :key="item.bannerId">
          <img
            :src="item.bannerUrl"
            @error="handleImageError"
            class="hero-banner-image"
          />
        </el-carousel-item>
      </el-carousel>
    </section>

    <section class="hero-grid reveal-up">
      <div class="hero-copy glass-panel">
        <p class="hero-kicker">Vibe Music Curated</p>
        <h1>{{ heroTitle }}</h1>
        <p class="hero-text">
          {{ heroDescription }}
        </p>
        <div class="hero-actions">
          <button
            class="hero-button hero-button-primary"
            @click="router.push('/library')"
          >
            进入曲库
          </button>
          <button
            class="hero-button hero-button-secondary"
            @click="router.push('/playlist')"
          >
            浏览歌单
          </button>
        </div>
        <div class="hero-shortcuts">
          <button class="shortcut-card" @click="router.push('/playlist')">
            <span>推荐歌单</span>
            <strong>从首页直接继续浏览</strong>
            <small>保留更少封面，进入更快。</small>
          </button>
          <button
            class="shortcut-card shortcut-card-accent"
            @click="handlePlayClick(featuredSong)"
          >
            <span>立即播放</span>
            <strong>{{ featuredSong.name }}</strong>
            <small>{{
              featuredSong.artists.map((artist) => artist.name).join(' / ')
            }}</small>
          </button>
          <button class="shortcut-card" @click="openAiAssistant">
            <span>AI 问答</span>
            <strong>打开 AI 音乐助理</strong>
            <small>按心情、场景、风格快速提问。</small>
          </button>
        </div>
        <div class="hero-metrics">
          <div class="metric-card">
            <span>精选歌单</span>
            <strong>{{ visiblePlaylists.length || 0 }}</strong>
          </div>
          <div class="metric-card">
            <span>推荐歌曲</span>
            <strong>{{ visibleSongs.length || 0 }}</strong>
          </div>
          <div class="metric-card">
            <span>AI 助手</span>
            <strong>在线</strong>
          </div>
        </div>
      </div>

      <div class="hero-visual glass-panel">
        <div class="hero-spotlight">
          <button
            class="hero-spotlight-card"
            @click="router.push(`/playlist/${heroLeadPlaylist.playlistId}`)"
          >
            <img
              :src="heroLeadPlaylist.coverUrl ?? coverImg"
              :alt="heroLeadPlaylist.title"
              class="hero-cover-image"
              @error="handleImageError"
            />
            <span class="hero-cover-glow"></span>
            <div class="hero-cover-meta hero-cover-meta-large">
              <p>Editor's Pick</p>
              <strong>{{ heroLeadPlaylist.title }}</strong>
            </div>
          </button>
          <div class="hero-side-list">
            <button
              v-for="(item, index) in heroSidePlaylists"
              :key="item.playlistId"
              class="hero-side-card"
              @click="router.push(`/playlist/${item.playlistId}`)"
            >
              <img
                :src="item.coverUrl ?? coverImg"
                :alt="item.title"
                class="hero-side-cover"
                @error="handleImageError"
              />
              <div class="hero-side-copy">
                <span>0{{ index + 2 }}</span>
                <strong>{{ item.title }}</strong>
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="content-section reveal-up delay-1">
      <div class="section-heading">
        <div>
          <p class="section-kicker">Today For You</p>
          <h2>今日为你推荐</h2>
        </div>
        <button class="text-link" @click="router.push('/playlist')">
          查看更多
          <icon-hugeicons:more class="text-lg" />
        </button>
      </div>

      <div class="playlist-grid">
        <button
          v-for="(item, index) in visiblePlaylists"
          :key="item.playlistId"
          class="playlist-card"
          @click="router.push(`/playlist/${item.playlistId}`)"
        >
          <div class="playlist-cover-wrap">
            <img
              :alt="item.title"
              loading="lazy"
              width="200"
              height="200"
              class="playlist-cover"
              :src="item.coverUrl ?? coverImg"
              @error="handleImageError"
            />
            <span class="playlist-index">0{{ index + 1 }}</span>
          </div>
          <div class="playlist-meta">
            <h3 class="playlist-title">{{ item.title }}</h3>
            <p>{{ item.subtitle }}</p>
          </div>
        </button>
      </div>
    </section>

    <section class="content-section reveal-up delay-2">
      <div class="section-heading">
        <div>
          <p class="section-kicker">Fresh Picks</p>
          <h2>相似推荐</h2>
        </div>
        <button class="text-link" @click="handleRefreshSongs()">
          刷新一组
          <icon-tabler:refresh class="text-lg" />
        </button>
      </div>

      <el-scrollbar class="songs-scroll">
        <div class="song-grid">
          <button
            v-for="(item, index) in visibleSongs"
            :key="item.id"
            class="song-card"
            :class="{ 'song-card-active': isCurrentPlaying(item.id) }"
            @click.stop="handlePlayClick(item)"
          >
            <span class="song-rank">0{{ index + 1 }}</span>
            <div class="song-cover-wrap">
              <el-image
                :alt="item.name"
                width="64"
                height="64"
                class="song-cover"
                :src="item.album.picUrl"
                :style="resolveSongVariant(item, index)"
              >
                <template #error>
                  <img
                    :src="coverImg"
                    :alt="item.name"
                    class="song-cover"
                    :style="resolveSongVariant(item, index)"
                  />
                </template>
              </el-image>
              <span class="song-overlay">
                <icon-tabler:player-play-filled class="text-lg" />
              </span>
            </div>

            <div class="song-main">
              <h3>{{ item.name }}</h3>
              <p>{{ item.artists.map((artist) => artist.name).join(' / ') }}</p>
            </div>

            <div class="song-side">
              <span>{{ formatTime(item.duration) }}</span>
            </div>
          </button>
        </div>
      </el-scrollbar>
    </section>
  </div>
</template>

<style scoped>
.home-shell {
  width: 100%;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 28px;
}
.glass-panel {
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.96),
    rgba(248, 250, 252, 0.9)
  );
  border: 1px solid rgba(148, 163, 184, 0.18);
  box-shadow: 0 22px 60px rgba(15, 23, 42, 0.08);
  backdrop-filter: blur(18px);
}
.hero-banner-panel {
  padding: 18px;
  border-radius: 28px;
  overflow: hidden;
}
.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 24px;
  align-items: stretch;
}
.hero-copy,
.hero-visual,
.content-section {
  border-radius: 28px;
}
.hero-copy {
  padding: 32px;
  position: relative;
  overflow: hidden;
  height: 360px;
}
.hero-copy::before {
  content: '';
  position: absolute;
  inset: auto -10% -30% auto;
  width: 260px;
  height: 260px;
  background: radial-gradient(
    circle,
    rgba(14, 165, 233, 0.18),
    transparent 68%
  );
  pointer-events: none;
}
.hero-kicker,
.section-kicker {
  margin: 0 0 10px;
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #0f766e;
}
.hero-copy h1 {
  margin: 0;
  max-width: 12ch;
  font-size: clamp(32px, 4vw, 54px);
  line-height: 1.02;
  color: #0f172a;
}
.hero-text {
  margin: 18px 0 0;
  max-width: 52ch;
  line-height: 1.75;
  color: #475569;
}
.hero-actions {
  margin-top: 24px;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.hero-shortcuts {
  margin-top: 22px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.shortcut-card {
  padding: 16px 18px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.84);
  border: 1px solid rgba(148, 163, 184, 0.18);
  text-align: left;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    border-color 0.25s ease;
}
.shortcut-card:hover {
  transform: translateY(-2px);
  border-color: rgba(37, 99, 235, 0.22);
  box-shadow: 0 16px 32px rgba(15, 23, 42, 0.08);
}
.shortcut-card span {
  display: block;
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #0f766e;
}
.shortcut-card strong {
  display: block;
  margin-top: 10px;
  color: #0f172a;
  font-size: 17px;
  line-height: 1.35;
}
.shortcut-card small {
  display: block;
  margin-top: 8px;
  color: #64748b;
  line-height: 1.5;
}
.shortcut-card-accent {
  background: linear-gradient(135deg, #0f172a, #2563eb);
}
.shortcut-card-accent span,
.shortcut-card-accent strong,
.shortcut-card-accent small {
  color: #fff;
}
.hero-button {
  border: none;
  border-radius: 999px;
  padding: 12px 20px;
  font-size: 14px;
  font-weight: 700;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    background-color 0.25s ease;
}
.hero-button:hover {
  transform: translateY(-2px);
}
.hero-button-primary {
  color: #fff;
  background: linear-gradient(135deg, #0f172a, #2563eb);
  box-shadow: 0 12px 28px rgba(37, 99, 235, 0.24);
}
.hero-button-secondary {
  color: #0f172a;
  background: rgba(255, 255, 255, 0.92);
}
.hero-metrics {
  margin-top: 26px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.metric-card {
  padding: 14px 16px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(148, 163, 184, 0.16);
}
.metric-card span {
  display: block;
  font-size: 12px;
  color: #64748b;
}
.metric-card strong {
  display: block;
  margin-top: 8px;
  font-size: 24px;
  color: #0f172a;
}
.hero-visual {
  padding: 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 360px;
  background: radial-gradient(
      circle at top right,
      rgba(96, 165, 250, 0.2),
      transparent 28%
    ),
    linear-gradient(180deg, rgba(15, 23, 42, 0.96), rgba(30, 41, 59, 0.92));
  color: #e2e8f0;
}
.hero-banner-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 22px;
}
.hero-spotlight {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(280px, 0.9fr);
  gap: 8px;
  height: 100%;
}
.hero-spotlight-card,
.hero-side-card {
  position: relative;
  overflow: hidden;
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
}
.hero-spotlight-card {
  min-height: 0;
  height: 100%;
  box-shadow: 0 24px 54px rgba(2, 6, 23, 0.34);
}
.hero-side-list {
  display: grid;
  grid-template-rows: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.hero-side-card {
  display: grid;
  grid-template-columns: 82px minmax(0, 1fr);
  align-items: stretch;
  min-height: 104px;
}
.hero-spotlight-card:hover,
.hero-side-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 22px 46px rgba(2, 6, 23, 0.24);
}
.hero-cover-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.hero-cover-glow {
  position: absolute;
  inset: auto auto -30% -8%;
  width: 160px;
  height: 160px;
  background: radial-gradient(
    circle,
    rgba(59, 130, 246, 0.38),
    transparent 70%
  );
  pointer-events: none;
}
.hero-cover-meta {
  position: absolute;
  inset: auto 0 0 0;
  padding: 16px;
  background: linear-gradient(
    180deg,
    rgba(15, 23, 42, 0.02),
    rgba(15, 23, 42, 0.8)
  );
  text-align: left;
}
.hero-cover-meta-large {
  padding: 13px 14px;
}
.hero-cover-meta p {
  margin: 0 0 6px;
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(226, 232, 240, 0.78);
}
.hero-cover-meta strong {
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.35;
  color: #fff;
  font-size: 16px;
}
.hero-cover-meta-large strong {
  font-size: 17px;
}
.hero-side-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.hero-side-copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  padding: 10px 12px;
  text-align: left;
}
.hero-side-copy span {
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #7dd3fc;
}
.hero-side-copy strong {
  font-size: 14px;
  line-height: 1.25;
  color: #f8fafc;
}
.content-section {
  padding: 24px;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.94),
    rgba(248, 250, 252, 0.84)
  );
  border: 1px solid rgba(148, 163, 184, 0.16);
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.06);
}
.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 18px;
}
.section-heading h2 {
  margin: 0;
  font-size: 28px;
  color: #0f172a;
}
.text-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #2563eb;
  font-weight: 700;
}
.playlist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
}
.playlist-card {
  overflow: hidden;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.14);
  box-shadow: 0 12px 34px rgba(15, 23, 42, 0.05);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease,
    border-color 0.3s ease;
}
.playlist-card:hover {
  transform: translateY(-6px);
  border-color: rgba(37, 99, 235, 0.22);
  box-shadow: 0 22px 44px rgba(15, 23, 42, 0.1);
}
.playlist-cover-wrap {
  aspect-ratio: 1;
  overflow: hidden;
  position: relative;
}
.playlist-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.45s ease;
}
.playlist-card:hover .playlist-cover {
  transform: scale(1.05);
}
.playlist-index {
  position: absolute;
  left: 12px;
  top: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 42px;
  height: 30px;
  border-radius: 999px;
  padding: 0 10px;
  background: rgba(15, 23, 42, 0.68);
  color: #f8fafc;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
  backdrop-filter: blur(10px);
}
.playlist-meta {
  padding: 14px 14px 16px;
  text-align: left;
}
.playlist-meta p {
  margin: 8px 0 0;
  font-size: 12px;
  color: #64748b;
  line-height: 1.55;
}
.playlist-title {
  margin: 0;
  display: -webkit-box;
  min-height: 2.75em;
  overflow: hidden;
  line-height: 1.35;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.songs-scroll {
  width: 100%;
}
.song-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 20px;
}
.song-card {
  display: grid;
  grid-template-columns: auto auto minmax(0, 1fr) auto;
  gap: 14px;
  align-items: center;
  width: 100%;
  padding: 12px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid transparent;
  transition:
    transform 0.28s ease,
    border-color 0.28s ease,
    box-shadow 0.28s ease;
}
.song-rank {
  width: 34px;
  text-align: center;
  font-size: 13px;
  font-weight: 700;
  color: #94a3b8;
}
.song-card:hover,
.song-card-active {
  transform: translateY(-2px);
  border-color: rgba(37, 99, 235, 0.2);
  box-shadow: 0 18px 36px rgba(15, 23, 42, 0.08);
}
.song-cover-wrap {
  position: relative;
  width: 68px;
  height: 68px;
  border-radius: 20px;
  overflow: hidden;
}
.song-cover {
  width: 68px;
  height: 68px;
  object-fit: cover;
}
.song-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  background: rgba(15, 23, 42, 0.45);
  opacity: 0;
  transition: opacity 0.25s ease;
}
.song-card:hover .song-overlay,
.song-card-active .song-overlay {
  opacity: 1;
}
.song-main {
  min-width: 0;
  text-align: left;
}
.song-main h3 {
  margin: 0;
  font-size: 15px;
  color: #0f172a;
}
.song-main p {
  margin: 6px 0 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #64748b;
  font-size: 13px;
}
.song-side {
  color: #64748b;
  font-size: 13px;
}
.delay-1 {
  animation-delay: 120ms;
}
.delay-2 {
  animation-delay: 220ms;
}
:deep(.el-carousel__item) {
  --el-carousel-item-scale: 1.08;
}
:deep(.hero-banner-panel .el-carousel__container) {
  border-radius: 24px;
}
@media (max-width: 1280px) {
  .playlist-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@media (max-width: 1024px) {
  .hero-grid {
    grid-template-columns: 1fr;
  }
  .hero-spotlight {
    grid-template-columns: 1fr;
  }
  .hero-shortcuts {
    grid-template-columns: 1fr;
  }
  .song-grid {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 768px) {
  .home-shell {
    padding: 16px;
    gap: 18px;
  }
  .hero-copy,
  .hero-banner-panel,
  .hero-visual,
  .content-section {
    padding: 18px;
    border-radius: 24px;
  }
  .hero-copy h1 {
    max-width: none;
    font-size: 34px;
  }
  .hero-copy {
    height: auto;
  }
  .hero-metrics,
  .playlist-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .hero-side-list {
    grid-template-columns: 1fr;
    grid-template-rows: none;
  }
  .hero-spotlight-card {
    min-height: 0;
    height: 100%;
  }
  .hero-side-card {
    grid-template-columns: 68px minmax(0, 1fr);
    min-height: 92px;
  }
  .hero-visual {
    height: auto;
  }
  .section-heading {
    align-items: flex-start;
    flex-direction: column;
  }
  .hero-cover-card {
    min-height: 140px;
  }
  .hero-cover-meta strong {
    font-size: 14px;
  }
  .song-card {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }
  .song-rank {
    display: none;
  }
}
</style>
