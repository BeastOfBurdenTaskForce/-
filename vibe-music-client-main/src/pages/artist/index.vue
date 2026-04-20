<script setup lang="ts">
import userAvatar from '@/assets/user.jpg'
import { getAllArtists } from '@/api/system'
import { categories } from '@/utils/enum'
import { pickFallbackCover } from '@/utils/fallbackMedia'
import { sanitizeImageUrl } from '@/utils/media'
import { getCoverVariantStyle } from '@/utils/mediaVariant'
import type { ComponentSize } from 'element-plus'

const router = useRouter()
const artistList = ref<any[]>([])

const selectedGender = ref('-1')
const selectedArea = ref('-1')
const currentPage = ref(1)
const pageSize = ref(8)

const state = reactive({
  size: 'default' as ComponentSize,
  disabled: false,
  background: false,
  layout: 'total, sizes, prev, pager, next, jumper',
  total: 0,
  pageSizes: [8, 16, 24, 32],
})

const searchKeyword = ref('')

const buildFallbackArtists = () =>
  Array.from({ length: pageSize.value }, (_, index) => ({
    artistId: 5000 + index,
    name: [
      'Aster',
      'Blue Echo',
      'Night Transit',
      'Mira',
      'Neon Lake',
      'Quiet Syntax',
    ][index % 6],
    picUrl: pickFallbackCover(index),
    alias: ['Vibe Session'],
  }))

const toggleMenu = (index: number) => {
  categories.value[index].isOpen = !categories.value[index].isOpen
}

const handleSizeChange = () => {
  currentPage.value = 1
  void handleGetArtistList()
}

const handleCurrentChange = () => {
  void handleGetArtistList()
}

const handleSubCategoryClick = (id: string, index: number) => {
  if (index === 0) {
    selectedGender.value = id
  } else {
    selectedArea.value = id
  }
  currentPage.value = 1
  void handleGetArtistList()
}

const handleGetArtistList = async () => {
  try {
    const params = {
      pageNum: currentPage.value,
      pageSize: pageSize.value,
      name: searchKeyword.value || null,
      gender:
        selectedGender.value === '-1'
          ? null
          : categories.value[0].subCategories.find(
              (item) => item.id === selectedGender.value
            )?.value,
      area:
        selectedArea.value === '-1'
          ? null
          : categories.value[1].subCategories.find(
              (item) => item.id === selectedArea.value
            )?.value,
    }

    const res = await getAllArtists(params)
    if (res.code === 0 && res.data) {
      const items = res.data.items ?? []
      artistList.value = (items.length ? items : buildFallbackArtists()).map(
        (item, index) => ({
          artistId: item.artistId ?? 5000 + index,
          name: item.artistName ?? item.name ?? `Artist ${index + 1}`,
          picUrl: sanitizeImageUrl(
            item.picUrl ?? item.artistPic ?? item.avatarUrl,
            pickFallbackCover(
              item.artistId ?? item.artistName ?? item.name ?? index
            )
          ),
          alias: item.alias || [],
        })
      )
      state.total = res.data.total ?? artistList.value.length
      return
    }
    throw new Error()
  } catch {
    artistList.value = buildFallbackArtists()
    state.total = artistList.value.length
  }
}

const handleSearch = () => {
  currentPage.value = 1
  void handleGetArtistList()
}

const handleReset = () => {
  searchKeyword.value = ''
  selectedGender.value = '-1'
  selectedArea.value = '-1'
  currentPage.value = 1
  void handleGetArtistList()
}

onMounted(() => {
  void handleGetArtistList()
})

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement
  target.src = userAvatar
}

const resolveArtistVariant = (artist: any, index: number) =>
  getCoverVariantStyle(artist.artistId || artist.name || index)
</script>

<template>
  <div class="artist-page flex h-full gap-6 p-4">
    <div class="artist-sidebar w-64 shrink-0 p-4">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-lg font-semibold">歌手分类</h2>
        <button
          class="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
          @click="handleReset"
        >
          <icon-bx:reset class="mr-1 h-4 w-4" />
          重置
        </button>
      </div>

      <nav>
        <div class="relative">
          <icon-akar-icons:search
            class="absolute left-3 top-1/2 -translate-y-1/2 transform text-muted-foreground"
          />
          <input
            v-model="searchKeyword"
            @keyup.enter="handleSearch"
            class="flex h-10 w-56 rounded-lg border border-input bg-background px-3 py-2 pl-10 text-sm transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-0"
            placeholder="搜索歌手"
          />
        </div>

        <div class="mb-2 mt-4">
          <button
            class="inline-flex h-10 w-full items-center justify-between gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
            @click="toggleMenu(0)"
          >
            {{ categories[0].name }}
            <icon-tabler:chevron-right
              :style="{
                transform: categories[0].isOpen
                  ? 'rotate(90deg)'
                  : 'rotate(0deg)',
                transition: 'transform 0.3s ease',
              }"
            />
          </button>
          <div v-show="categories[0].isOpen" class="ml-4 mt-1 space-y-1">
            <button
              v-for="subCategory in categories[0].subCategories"
              :key="subCategory.id"
              class="inline-flex h-9 w-48 items-center justify-start gap-2 rounded-md px-3 text-sm font-medium transition-colors"
              :class="
                selectedGender === subCategory.id
                  ? 'bg-activeMenuBg text-accent-foreground'
                  : 'hover:bg-hoverMenuBg text-foreground'
              "
              @click="handleSubCategoryClick(subCategory.id, 0)"
            >
              {{ subCategory.label }}
            </button>
          </div>
        </div>

        <div class="mb-2">
          <button
            class="inline-flex h-10 w-full items-center justify-between gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
            @click="toggleMenu(1)"
          >
            {{ categories[1].name }}
            <icon-tabler:chevron-right
              :style="{
                transform: categories[1].isOpen
                  ? 'rotate(90deg)'
                  : 'rotate(0deg)',
                transition: 'transform 0.3s ease',
              }"
            />
          </button>
          <div v-show="categories[1].isOpen" class="ml-4 mt-1 space-y-1">
            <button
              v-for="subCategory in categories[1].subCategories"
              :key="subCategory.id"
              class="inline-flex h-9 w-48 items-center justify-start gap-2 rounded-md px-3 text-sm font-medium transition-colors"
              :class="
                selectedArea === subCategory.id
                  ? 'bg-activeMenuBg text-accent-foreground'
                  : 'hover:bg-hoverMenuBg text-foreground'
              "
              @click="handleSubCategoryClick(subCategory.id, 1)"
            >
              {{ subCategory.label }}
            </button>
          </div>
        </div>
      </nav>
    </div>

    <main class="artist-main flex-1 overflow-hidden">
      <div class="artist-content h-full p-2 md:p-4 lg:p-6">
        <div class="mb-6 flex items-end justify-between gap-4">
          <div>
            <p class="artist-kicker">Curated Artists</p>
            <h2 class="artist-heading">Artist Picks</h2>
          </div>
          <p class="artist-count">{{ state.total || artistList.length }} artists</p>
        </div>

        <div class="artist-grid">
          <div
            v-for="(artist, index) in artistList"
            :key="artist.artistId"
            class="artist-card group"
          >
            <button
              class="artist-card-button"
              @click="router.push(`/artist/${artist.artistId}`)"
            >
              <div class="artist-cover-shell">
                <el-image
                  lazy
                  :alt="artist.name"
                  class="artist-cover-image"
                  :src="artist.picUrl"
                  :style="resolveArtistVariant(artist, index)"
                  @error="handleImageError"
                />
                <div class="artist-cover-overlay"></div>
                <span class="artist-index">0{{ (index % 9) + 1 }}</span>
                <div class="artist-meta">
                  <p class="artist-label">Artist</p>
                  <h3>{{ artist.name }}</h3>
                  <p v-if="artist.alias && artist.alias.length > 0">
                    {{ artist.alias.join(' / ') }}
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <nav class="mx-auto mt-6 flex w-full justify-center">
        <el-pagination
          v-model:page-size="pageSize"
          v-model:currentPage="currentPage"
          v-bind="state"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </nav>
    </main>
  </div>
</template>

<style scoped>
.artist-page {
  background:
    radial-gradient(circle at top left, rgba(59, 130, 246, 0.08), transparent 26%),
    linear-gradient(180deg, rgba(248, 250, 252, 0.9), rgba(241, 245, 249, 0.96));
}

.artist-sidebar,
.artist-main {
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(148, 163, 184, 0.18);
  box-shadow: 0 20px 48px rgba(15, 23, 42, 0.08);
  backdrop-filter: blur(14px);
}

.artist-content {
  overflow: auto;
}

.artist-kicker {
  margin: 0 0 8px;
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #0f766e;
}

.artist-heading {
  margin: 0;
  font-size: 32px;
  color: #0f172a;
}

.artist-count {
  margin: 0;
  color: #64748b;
  font-weight: 600;
}

.artist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 22px;
}

.artist-card {
  min-width: 0;
}

.artist-card-button {
  width: 100%;
  text-align: left;
}

.artist-cover-shell {
  position: relative;
  overflow: hidden;
  aspect-ratio: 0.9;
  border-radius: 28px;
  background: #e2e8f0;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.12);
}

.artist-cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.artist-card:hover .artist-cover-image {
  transform: scale(1.06);
}

.artist-cover-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.06), rgba(15, 23, 42, 0.76));
}

.artist-index {
  position: absolute;
  top: 14px;
  left: 14px;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 42px;
  height: 30px;
  padding: 0 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.18);
  color: #f8fafc;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  backdrop-filter: blur(10px);
}

.artist-meta {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
  padding: 20px 18px 18px;
  color: #fff;
}

.artist-label {
  margin: 0 0 8px;
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(226, 232, 240, 0.78);
}

.artist-meta h3 {
  margin: 0;
  font-size: 22px;
  line-height: 1.2;
}

.artist-meta p:last-child {
  margin: 8px 0 0;
  font-size: 13px;
  color: rgba(226, 232, 240, 0.88);
}

@media (max-width: 1024px) {
  .artist-page {
    flex-direction: column;
  }

  .artist-sidebar {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .artist-page {
    padding: 12px;
    gap: 14px;
  }

  .artist-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }

  .artist-heading {
    font-size: 26px;
  }
}
</style>
