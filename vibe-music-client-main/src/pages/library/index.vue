<script setup lang="ts">
import { getAllSongs } from '@/api/system'
import { useLibraryStore } from '@/stores/modules/library'
import { pickFallbackCover } from '@/utils/fallbackMedia'
import { ElMessage } from 'element-plus'
import type { ComponentSize } from 'element-plus'

const route = useRoute()
const libraryStore = useLibraryStore()

const props = defineProps({
  selected: {
    type: String,
    default: '1',
  },
})

const tableData = computed(() => libraryStore.tableData)
const loading = ref(false)
const loadFailed = ref(false)
const currentPage = ref(1)
const pageSize = ref(20)
const searchKeyword = computed(() => String(route.query.query || '').trim())
const songCount = computed(() => state.total || tableData.value?.items?.length || 0)
const libraryCopy =
  '\u5728\u8fd9\u91cc\u96c6\u4e2d\u67e5\u627e\u5168\u90e8\u66f2\u76ee\u3001\u5feb\u901f\u56de\u770b\u6700\u8fd1\u641c\u7d22\u3002'
const heroImages = computed(() =>
  Array.from({ length: 4 }, (_, index) =>
    pickFallbackCover(searchKeyword.value || `library-${currentPage.value}-${index}`)
  )
)

const state = reactive({
  size: 'default' as ComponentSize,
  disabled: false,
  background: false,
  layout: 'total, sizes, prev, pager, next, jumper',
  total: 0,
  pageSizes: [20, 30, 50],
})

const handleSizeChange = () => {
  currentPage.value = 1
  void getSongs()
}

const handleCurrentChange = () => {
  void getSongs()
}

const getSongs = async () => {
  loading.value = true
  loadFailed.value = false
  libraryStore.setTableData(null)

  try {
    const res = await getAllSongs({
      pageNum: currentPage.value,
      pageSize: pageSize.value,
      songName: searchKeyword.value,
      artistName: '',
      album: '',
    })

    if (res.code === 0 && res.data) {
      libraryStore.setTableData(res.data)
      state.total = res.data.total || 0
      return
    }

    throw new Error(res.message || 'Load songs failed')
  } catch (error: any) {
    loadFailed.value = true
    state.total = 0
    ElMessage.error(error.message || 'Load songs failed')
  } finally {
    loading.value = false
  }
}

watch(
  () => [route.query.query, props.selected],
  (val) => {
    if (!val[1] || val[1] !== '1') return
    currentPage.value = 1
    void getSongs()
  },
  {
    immediate: true,
  }
)
</script>

<template>
  <div class="library-page flex h-full flex-1 flex-col gap-4 p-4">
    <section class="library-strip">
      <div class="library-strip-copy">
        <h1>全部歌曲</h1>
        <p>{{ libraryCopy }}</p>
        <span>{{ loading ? '加载中...' : `共 ${songCount} 首` }}</span>
      </div>
      <div class="library-strip-gallery">
        <img
          v-for="(image, index) in heroImages"
          :key="`${image}-${index}`"
          :src="image"
          :alt="`library-cover-${index}`"
          class="strip-image"
        />
      </div>
    </section>

    <section class="library-panel">
      <div class="library-toolbar">
        <div>
          <h2>曲库</h2>
          <p v-if="searchKeyword">当前搜索：{{ searchKeyword }}</p>
        </div>
        <span class="toolbar-status">{{ songCount }} 首歌曲</span>
      </div>

      <div v-if="loadFailed" class="library-state">
        <icon-tabler:alert-circle class="state-icon" />
        <h3>曲库加载失败</h3>
        <p>请确认后端服务已启动，然后重试。</p>
        <el-button type="primary" @click="getSongs">重试</el-button>
      </div>

      <div v-else-if="loading" class="library-state">
        <el-skeleton animated :rows="8" />
      </div>

      <div v-else-if="!tableData?.items?.length" class="library-state">
        <icon-tabler:music-off class="state-icon" />
        <h3>暂无歌曲</h3>
        <p>可以尝试更换关键词后再搜索。</p>
      </div>

      <template v-else>
        <Table :data="tableData.items" class="flex-1 overflow-x-hidden" />
        <nav class="mt-3 flex w-full justify-center">
          <el-pagination
            v-model:page-size="pageSize"
            v-model:currentPage="currentPage"
            v-bind="state"
            class="library-pagination"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </nav>
      </template>
    </section>
  </div>
</template>

<style scoped>
.library-page {
  background: transparent;
}

.library-strip,
.library-panel {
  background: var(--el-bg-color);
  border-radius: 16px;
  border: 1px solid rgba(148, 163, 184, 0.12);
}

.library-strip {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 18px;
  padding: 18px;
}

.library-strip-copy h1 {
  margin: 0;
  font-size: 28px;
  color: #0f172a;
}

.library-strip-copy p {
  margin: 10px 0 0;
  color: #64748b;
  line-height: 1.65;
}

.library-strip-copy span {
  display: inline-block;
  margin-top: 12px;
  color: #0f766e;
  font-size: 13px;
  font-weight: 600;
}

.library-strip-gallery {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  align-items: stretch;
}

.strip-image {
  width: 100%;
  height: 92px;
  object-fit: cover;
  border-radius: 12px;
}

.library-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 16px;
}

.library-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}

.library-toolbar h2 {
  margin: 0;
  color: #0f172a;
  font-size: 22px;
}

.library-toolbar p,
.toolbar-status {
  margin: 6px 0 0;
  color: #64748b;
}

.library-state {
  min-height: 260px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-align: center;
  color: #64748b;
}

.library-state h3 {
  margin: 0;
  font-size: 22px;
  color: #0f172a;
}

.library-state p {
  margin: 0;
}

.state-icon {
  font-size: 34px;
  color: #2563eb;
}

.library-pagination :deep(.btn-prev),
.library-pagination :deep(.btn-next),
.library-pagination :deep(.el-pager li) {
  border-radius: 10px;
}

@media (max-width: 900px) {
  .library-strip {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .library-page {
    padding: 12px;
  }

  .library-strip,
  .library-panel {
    padding: 14px;
  }

  .library-strip-gallery {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
