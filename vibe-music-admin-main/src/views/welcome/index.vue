<script setup lang="ts">
import { computed, ref, unref } from "vue";
import ReCol from "@/components/ReCol";
import { useDark } from "./utils";
import { ReNormalCountTo } from "@/components/ReCountTo";
import { ChartBar, ChartLine, ChartPie1, ChartPie2 } from "./components/charts";
import useChartData from "./hooks/useChartData";
import GroupLine from "@iconify-icons/ri/group-line";
import Artist from "@iconify-icons/ri/mic-fill";
import Music from "@iconify-icons/ri/music-2-fill";
import Album from "@iconify-icons/ri/album-fill";

defineOptions({
  name: "Welcome"
});

const { isDark } = useDark();

const {
  userCount,
  artistCount,
  songCount,
  playlistCount,
  westernPopCount,
  chinesePopCount,
  cantonesePopCount,
  koreanPopCount,
  classicCount,
  hiphopCount,
  rockCount,
  electronicCount,
  jazzCount,
  lightCount,
  countAmerica,
  countChina,
  countKorea,
  countJapan,
  countGermany,
  countBritain,
  maleCount,
  femaleCount
} = useChartData();

const pieChartData1 = ref([
  { value: westernPopCount, name: "欧美流行" },
  { value: chinesePopCount, name: "华语流行" },
  { value: cantonesePopCount, name: "粤语流行" },
  { value: koreanPopCount, name: "韩流" },
  { value: classicCount, name: "古典" },
  { value: hiphopCount, name: "说唱" },
  { value: rockCount, name: "摇滚" },
  { value: electronicCount, name: "电子" },
  { value: jazzCount, name: "爵士" },
  { value: lightCount, name: "轻音乐" }
]);

const pieChartData2 = ref([
  { value: maleCount, name: "男歌手" },
  { value: femaleCount, name: "女歌手" }
]);

const statCards = computed(() => [
  {
    title: "用户总量",
    value: unref(userCount),
    hint: "近 7 天保持稳定增长",
    icon: GroupLine,
    accent: "#3b82f6",
    surface: "#eff6ff",
    chart: [210, 439, 530, 496, 575, 680, 845]
  },
  {
    title: "歌手总量",
    value: unref(artistCount),
    hint: "新签约与收录持续增加",
    icon: Artist,
    accent: "#f97316",
    surface: "#fff7ed",
    chart: [210, 399, 500, 492, 652, 688, 850]
  },
  {
    title: "歌曲总量",
    value: unref(songCount),
    hint: "内容池已形成稳定供给",
    icon: Music,
    accent: "#10b981",
    surface: "#ecfdf5",
    chart: [2101, 3399, 5300, 4962, 6952, 6808, 8450]
  },
  {
    title: "歌单总量",
    value: unref(playlistCount),
    hint: "策展内容正在拉高留存",
    icon: Album,
    accent: "#8b5cf6",
    surface: "#f5f3ff",
    chart: [2101, 5288, 4239, 4962, 6752, 5208, 7450]
  }
]);

const countrySummary = computed(() => [
  { label: "美国", value: unref(countAmerica) },
  { label: "中国", value: unref(countChina) },
  { label: "韩国", value: unref(countKorea) },
  { label: "日本", value: unref(countJapan) },
  { label: "德国", value: unref(countGermany) },
  { label: "英国", value: unref(countBritain) }
]);
</script>

<template>
  <div class="welcome-shell">
    <section class="hero-panel">
      <div>
        <p class="hero-kicker">Vibe Music Console</p>
        <h1>内容、创作者和曲库运营，都在一个更清晰的首页里。</h1>
        <p class="hero-text">
          这块欢迎页重新聚焦后台日常最常看的三类信息：规模、结构和趋势。
          视觉上和前台保持同一品牌体系，但保留管理端需要的信息密度。
        </p>
      </div>
      <div class="hero-meta">
        <div class="hero-chip">
          <span>总歌曲</span>
          <strong>{{ songCount }}</strong>
        </div>
        <div class="hero-chip">
          <span>总歌单</span>
          <strong>{{ playlistCount }}</strong>
        </div>
        <div class="hero-chip">
          <span>男女歌手</span>
          <strong>{{ maleCount }}/{{ femaleCount }}</strong>
        </div>
      </div>
    </section>

    <el-row :gutter="20">
      <re-col
        v-for="(card, index) in statCards"
        :key="card.title"
        v-motion
        class="mb-[20px]"
        :value="6"
        :md="12"
        :sm="12"
        :xs="24"
        :initial="{ opacity: 0, y: 40 }"
        :enter="{ opacity: 1, y: 0, transition: { delay: 80 * (index + 1) } }"
      >
        <el-card class="stat-card" shadow="never">
          <div class="stat-card__head">
            <div>
              <p>{{ card.title }}</p>
              <strong>{{ card.hint }}</strong>
            </div>
            <div
              class="stat-card__icon"
              :style="{
                backgroundColor: isDark
                  ? 'rgba(15, 23, 42, 0.72)'
                  : card.surface
              }"
            >
              <IconifyIconOffline
                :icon="card.icon"
                :color="card.accent"
                width="18"
              />
            </div>
          </div>

          <div class="stat-card__body">
            <ReNormalCountTo
              :duration="2200"
              :fontSize="'2.4em'"
              :startVal="0"
              :endVal="card.value"
            />
            <ChartLine
              class="!w-[42%]"
              :color="card.accent"
              :data="card.chart"
            />
          </div>
        </el-card>
      </re-col>

      <re-col
        v-motion
        class="mb-[20px]"
        :value="16"
        :xs="24"
        :initial="{ opacity: 0, y: 40 }"
        :enter="{ opacity: 1, y: 0, transition: { delay: 420 } }"
      >
        <el-card class="panel-card" shadow="never">
          <div class="panel-head">
            <div>
              <p class="panel-kicker">Content Mix</p>
              <h2>歌曲类型分布</h2>
            </div>
          </div>
          <ChartPie1 :chartData="pieChartData1" />
        </el-card>
      </re-col>

      <re-col
        v-motion
        class="mb-[20px]"
        :value="8"
        :xs="24"
        :initial="{ opacity: 0, y: 40 }"
        :enter="{ opacity: 1, y: 0, transition: { delay: 500 } }"
      >
        <el-card class="panel-card insight-card" shadow="never">
          <div class="panel-head">
            <div>
              <p class="panel-kicker">Quick Notes</p>
              <h2>今日观察</h2>
            </div>
          </div>

          <div class="insight-list">
            <div class="insight-item">
              <span>内容池</span>
              <strong>{{ songCount }} 首歌曲已可用于推荐和搜索</strong>
            </div>
            <div class="insight-item">
              <span>创作者结构</span>
              <strong>女歌手 {{ femaleCount }}，男歌手 {{ maleCount }}</strong>
            </div>
            <div class="insight-item">
              <span>地域覆盖</span>
              <strong>中国、美国、韩国仍是核心供给来源</strong>
            </div>
          </div>

          <div class="country-grid">
            <div
              v-for="item in countrySummary"
              :key="item.label"
              class="country-chip"
            >
              <span>{{ item.label }}</span>
              <strong>{{ item.value }}</strong>
            </div>
          </div>
        </el-card>
      </re-col>

      <re-col
        v-motion
        class="mb-[20px]"
        :value="12"
        :xs="24"
        :initial="{ opacity: 0, y: 40 }"
        :enter="{ opacity: 1, y: 0, transition: { delay: 560 } }"
      >
        <el-card class="panel-card" shadow="never">
          <div class="panel-head">
            <div>
              <p class="panel-kicker">Artist Regions</p>
              <h2>歌手国籍分布</h2>
            </div>
          </div>
          <ChartBar
            :barChartData="[
              countAmerica,
              countChina,
              countKorea,
              countJapan,
              countGermany,
              countBritain
            ]"
          />
        </el-card>
      </re-col>

      <re-col
        v-motion
        class="mb-[20px]"
        :value="12"
        :xs="24"
        :initial="{ opacity: 0, y: 40 }"
        :enter="{ opacity: 1, y: 0, transition: { delay: 640 } }"
      >
        <el-card class="panel-card" shadow="never">
          <div class="panel-head">
            <div>
              <p class="panel-kicker">Artist Mix</p>
              <h2>歌手性别比例</h2>
            </div>
          </div>
          <ChartPie2 :chartData="pieChartData2" />
        </el-card>
      </re-col>
    </el-row>
  </div>
</template>

<style lang="scss" scoped>
.welcome-shell {
  padding: 6px 4px 0;
}

.hero-panel {
  display: flex;
  gap: 24px;
  justify-content: space-between;
  padding: 28px 30px;
  margin-bottom: 20px;
  background: radial-gradient(
      circle at top right,
      rgb(96 165 250 / 18%),
      transparent 22%
    ),
    linear-gradient(135deg, rgb(255 255 255 / 98%), rgb(241 245 249 / 96%));
  border: 1px solid rgb(148 163 184 / 14%);
  border-radius: 28px;
  box-shadow: 0 20px 45px rgb(15 23 42 / 8%);
}

.hero-kicker,
.panel-kicker {
  margin: 0 0 10px;
  font-size: 12px;
  color: #0f766e;
  text-transform: uppercase;
  letter-spacing: 0.18em;
}

.hero-panel h1,
.panel-head h2 {
  margin: 0;
  color: #0f172a;
}

.hero-panel h1 {
  max-width: 14ch;
  font-size: clamp(30px, 4vw, 48px);
  line-height: 1.05;
}

.hero-text {
  max-width: 62ch;
  margin: 16px 0 0;
  line-height: 1.7;
  color: #475569;
}

.hero-meta {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  align-self: end;
  min-width: 360px;
}

.hero-chip,
.country-chip {
  padding: 16px 18px;
  background: rgb(255 255 255 / 82%);
  border: 1px solid rgb(148 163 184 / 14%);
  border-radius: 20px;
}

.hero-chip span,
.country-chip span,
.insight-item span,
.stat-card__head p {
  display: block;
  font-size: 12px;
  color: #64748b;
}

.hero-chip strong,
.country-chip strong,
.insight-item strong,
.stat-card__head strong {
  display: block;
  margin-top: 8px;
  color: #0f172a;
}

.stat-card,
.panel-card {
  background: linear-gradient(
    180deg,
    rgb(255 255 255 / 98%),
    rgb(248 250 252 / 94%)
  );
  border: 1px solid rgb(148 163 184 / 14%);
  border-radius: 24px;
  box-shadow: 0 18px 40px rgb(15 23 42 / 7%);
}

.stat-card__head,
.panel-head {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  justify-content: space-between;
}

.stat-card__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 14px;
}

.stat-card__body {
  display: flex;
  gap: 12px;
  align-items: flex-end;
  justify-content: space-between;
  margin-top: 18px;
}

.insight-card {
  min-height: 100%;
}

.insight-list {
  display: grid;
  gap: 12px;
  margin-top: 18px;
}

.insight-item {
  padding: 14px 16px;
  background: rgb(248 250 252 / 92%);
  border: 1px solid rgb(148 163 184 / 12%);
  border-radius: 18px;
}

.country-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 18px;
}

:deep(.el-card) {
  --el-card-border-color: transparent;
}

:deep(.el-card__body) {
  padding: 24px;
}

:deep(.el-progress--line) {
  width: 85%;
}

:deep(.el-progress-bar__innerText) {
  font-size: 15px;
}

:deep(.el-scrollbar__bar) {
  display: none;
}

@media (width <= 1200px) {
  .hero-panel {
    flex-direction: column;
  }

  .hero-meta {
    min-width: 0;
  }
}

@media (width <= 768px) {
  .hero-panel {
    padding: 22px;
  }

  .hero-meta,
  .country-grid {
    grid-template-columns: 1fr;
  }
}
</style>
