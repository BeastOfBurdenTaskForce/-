<script setup lang="ts">
import coverImage from '@/assets/cover.png'
import { sendAiMessage } from '@/api/ai'
import { ElMessage } from 'element-plus'
import { computed, nextTick, onMounted, onUnmounted, watch } from 'vue'

interface ChatMessage {
  role: 'assistant' | 'user'
  content: string
}

const open = ref(false)
const fullscreen = ref(false)
const loading = ref(false)
const input = ref('')
const messagesViewport = ref<HTMLElement | null>(null)

const suggestions = ref([
  '推荐几首适合深夜放松听的歌',
  '按通勤场景帮我做一个节奏感强的歌单',
  '我想听像 City Pop 一样轻盈的中文歌',
  '给我一组适合下雨天循环的治愈歌曲',
])

const messages = ref<ChatMessage[]>([
  {
    role: 'assistant',
    content:
      '我是你的 AI 音乐助理。你可以告诉我心情、场景、风格或歌手偏好，我会帮你整理更贴近当下状态的听歌建议。',
  },
])

const hasConversation = computed(() => messages.value.length > 1)

const ideaCards = computed(() => [
  {
    title: '情绪电台',
    caption: '晚风 / 雨天 / 沉静',
    prompt: '按今晚安静、沉浸、适合戴耳机的感觉推荐歌曲',
  },
  {
    title: '通勤节拍',
    caption: '地铁 / 开车 / 提神',
    prompt: '帮我推荐适合通勤路上听的律动感歌曲',
  },
  {
    title: '歌单策展',
    caption: '风格 / 节奏 / 主题',
    prompt: '请帮我生成一个适合学习专注的 10 首歌歌单',
  },
])

const assistantStatus = computed(() => (loading.value ? '正在整理推荐...' : '在线，可直接提问'))

const scrollMessagesToBottom = async () => {
  await nextTick()
  if (messagesViewport.value) {
    messagesViewport.value.scrollTop = messagesViewport.value.scrollHeight
  }
}

watch(
  () => messages.value.length,
  () => {
    scrollMessagesToBottom()
  }
)

watch(open, (value) => {
  if (value) {
    scrollMessagesToBottom()
  } else {
    fullscreen.value = false
  }
})

const closeAssistant = () => {
  open.value = false
}

const toggleAssistant = () => {
  open.value = !open.value
}

const toggleFullscreen = () => {
  fullscreen.value = !fullscreen.value
  scrollMessagesToBottom()
}

const handleWindowKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && fullscreen.value) {
    fullscreen.value = false
  }
}

const handleTextareaEnter = (event: KeyboardEvent) => {
  if (event.shiftKey) {
    return
  }

  event.preventDefault()
  void sendMessage()
}

onMounted(() => {
  window.addEventListener('keydown', handleWindowKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleWindowKeydown)
})

const sendMessage = async (preset?: string) => {
  const content = (preset ?? input.value).trim()
  if (!content || loading.value) {
    return
  }

  messages.value.push({ role: 'user', content })
  input.value = ''
  loading.value = true
  scrollMessagesToBottom()

  try {
    const result = await sendAiMessage(content)
    if (result.code !== 0 || !result.data?.reply) {
      throw new Error(result.message || 'AI 回复失败')
    }

    messages.value.push({
      role: 'assistant',
      content: result.data.reply,
    })

    if (Array.isArray(result.data.suggestions) && result.data.suggestions.length > 0) {
      suggestions.value = result.data.suggestions.slice(0, 4)
    }
  } catch (error: any) {
    ElMessage.error(error?.message || '发送失败，请稍后重试')
  } finally {
    loading.value = false
    scrollMessagesToBottom()
  }
}
</script>

<template>
  <div class="ai-assistant">
    <transition name="assistant-panel">
      <div v-if="open" class="assistant-overlay" :class="{ fullscreen }">
        <button class="assistant-backdrop" @click="closeAssistant"></button>

        <section class="assistant-panel" :class="{ fullscreen }">
          <div class="assistant-glow assistant-glow-top"></div>
          <div class="assistant-glow assistant-glow-bottom"></div>

          <header v-if="!hasConversation" class="assistant-header">
            <div class="assistant-brand">
              <div class="assistant-brand-copy">
                <p class="assistant-kicker">Vibe Music AI</p>
                <h2>把此刻的情绪，翻译成一组更对味的歌。</h2>
                <p class="assistant-subtitle">
                  输入心情、场景、歌手偏好或想要的氛围，我会帮你整理更贴近当下状态的推荐。
                </p>
              </div>

              <div class="assistant-cover-card">
                <img :src="coverImage" alt="Vibe Music cover" class="assistant-cover-image" />
                <div class="assistant-cover-overlay">
                  <span>Now Curating</span>
                  <strong>{{ assistantStatus }}</strong>
                </div>
              </div>
            </div>

            <div class="assistant-toolbar">
              <span class="assistant-status-dot"></span>
              <span class="assistant-status-text">{{ assistantStatus }}</span>
              <button class="assistant-action" @click="toggleFullscreen">
                <icon-tabler:minimize v-if="fullscreen" class="text-lg" />
                <icon-tabler:maximize v-else class="text-lg" />
              </button>
              <button class="assistant-action" @click="closeAssistant">
                <icon-tabler:x class="text-lg" />
              </button>
            </div>
          </header>

          <section v-if="!hasConversation" class="assistant-ideas">
            <button
              v-for="item in ideaCards"
              :key="item.title"
              class="idea-card"
              @click="sendMessage(item.prompt)"
            >
              <span>{{ item.caption }}</span>
              <strong>{{ item.title }}</strong>
            </button>
          </section>

          <section ref="messagesViewport" class="assistant-messages">
            <article
              v-for="(message, index) in messages"
              :key="index"
              class="message-row"
              :class="message.role"
            >
              <div class="message-avatar">
                {{ message.role === 'assistant' ? 'AI' : 'ME' }}
              </div>

              <div class="message-main">
                <span class="message-role">
                  {{ message.role === 'assistant' ? 'Vibe Music AI' : '你的输入' }}
                </span>
                <div class="message-bubble">
                  {{ message.content }}
                </div>
              </div>
            </article>

            <article v-if="loading" class="message-row assistant">
              <div class="message-avatar">AI</div>
              <div class="message-main">
                <span class="message-role">Vibe Music AI</span>
                <div class="message-bubble typing-bubble">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </article>
          </section>

          <footer class="assistant-footer">
            <div class="assistant-footer-head">
              <div>
                <strong>灵感入口</strong>
                <small>点击即可发送，也可以直接输入更具体的偏好。</small>
              </div>
            </div>

            <div class="assistant-suggestions">
              <button
                v-for="item in suggestions"
                :key="item"
                class="suggestion-chip"
                @click="sendMessage(item)"
              >
                {{ item }}
              </button>
            </div>

            <div class="assistant-input-shell">
              <el-input
                v-model="input"
                type="textarea"
                :rows="3"
                resize="none"
                placeholder="例如：我想听适合凌晨写代码时循环的电子氛围歌。按 Enter 发送，Shift + Enter 换行。"
                @keydown.enter="handleTextareaEnter"
              />

              <div class="assistant-input-actions">
                <span class="assistant-shortcut">
                  {{ fullscreen ? 'Esc 退出全屏，Enter 发送' : 'Enter 发送，Shift + Enter 换行' }}
                </span>
                <el-button class="assistant-send" type="primary" :loading="loading" @click="sendMessage()">
                  发送推荐
                </el-button>
              </div>
            </div>
          </footer>
        </section>
      </div>
    </transition>

    <button class="assistant-trigger" @click="toggleAssistant" aria-label="打开 AI 音乐助理">
      <span class="assistant-trigger-icon">
        <icon-tabler:message-chatbot-filled class="text-2xl" />
      </span>
      <span class="assistant-trigger-copy">
        <strong>AI 音乐助理</strong>
        <small>推荐 / 歌单 / 情绪场景</small>
      </span>
      <span class="assistant-trigger-pulse"></span>
    </button>
  </div>
</template>

<style scoped>
.ai-assistant {
  --assistant-primary: #2563eb;
  --assistant-secondary: #06b6d4;
  --assistant-ink: #0f172a;
  --assistant-muted: #64748b;
  position: fixed;
  right: 24px;
  bottom: 108px;
  z-index: 40;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.assistant-overlay {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 18px 18px 108px;
  pointer-events: none;
}

.assistant-overlay.fullscreen {
  padding: 18px;
}

.assistant-backdrop {
  position: absolute;
  inset: 0;
  border: none;
  background: rgba(15, 23, 42, 0.3);
  backdrop-filter: blur(10px);
  pointer-events: auto;
}

.assistant-panel {
  position: relative;
  z-index: 1;
  width: min(440px, calc(100vw - 24px));
  height: min(780px, calc(100vh - 130px));
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr) auto;
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.22);
  border-radius: 34px;
  background:
    radial-gradient(circle at top right, rgba(125, 211, 252, 0.18), transparent 28%),
    radial-gradient(circle at bottom left, rgba(59, 130, 246, 0.12), transparent 24%),
    linear-gradient(180deg, rgba(249, 251, 255, 0.97), rgba(240, 247, 255, 0.94) 42%, rgba(255, 255, 255, 0.98));
  box-shadow:
    0 32px 90px rgba(15, 23, 42, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.66);
  backdrop-filter: blur(20px);
  pointer-events: auto;
  isolation: isolate;
}

.assistant-panel.fullscreen {
  width: 100%;
  height: 100%;
  max-width: none;
}

.assistant-glow {
  position: absolute;
  border-radius: 999px;
  pointer-events: none;
  filter: blur(8px);
}

.assistant-glow-top {
  top: -40px;
  right: -20px;
  width: 200px;
  height: 200px;
  background: rgba(37, 99, 235, 0.16);
}

.assistant-glow-bottom {
  bottom: -50px;
  left: -30px;
  width: 180px;
  height: 180px;
  background: rgba(6, 182, 212, 0.14);
}

.assistant-header,
.assistant-ideas,
.assistant-footer {
  position: relative;
  z-index: 1;
}

.assistant-header {
  padding: 22px 22px 14px;
}

.assistant-brand {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 136px;
  gap: 16px;
  align-items: stretch;
}

.assistant-kicker {
  margin: 0;
  color: #0f766e;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.assistant-brand-copy h2 {
  margin: 10px 0 8px;
  font-size: 30px;
  line-height: 1.04;
  letter-spacing: -0.04em;
  color: var(--assistant-ink);
}

.assistant-subtitle {
  margin: 0;
  max-width: 34ch;
  color: #475569;
  font-size: 13px;
  line-height: 1.65;
}

.assistant-cover-card {
  position: relative;
  min-height: 152px;
  overflow: hidden;
  border-radius: 24px;
  border: 1px solid rgba(148, 163, 184, 0.14);
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.12);
}

.assistant-cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.assistant-cover-overlay {
  position: absolute;
  inset: auto 0 0 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px;
  color: #fff;
  text-align: left;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.02), rgba(15, 23, 42, 0.86));
}

.assistant-cover-overlay span {
  font-size: 10px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(226, 232, 240, 0.82);
}

.assistant-cover-overlay strong {
  font-size: 13px;
  line-height: 1.4;
}

.assistant-toolbar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 14px;
}

.assistant-status-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: linear-gradient(135deg, #22c55e, #14b8a6);
  box-shadow: 0 0 0 6px rgba(34, 197, 94, 0.12);
}

.assistant-status-text {
  margin-right: auto;
  color: var(--assistant-muted);
  font-size: 12px;
  font-weight: 700;
}

.assistant-action {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 16px;
  color: var(--assistant-ink);
  background: rgba(255, 255, 255, 0.78);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
}

.assistant-ideas {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  padding: 0 22px 14px;
}

.idea-card {
  min-height: 88px;
  padding: 14px;
  border: 1px solid rgba(148, 163, 184, 0.14);
  border-radius: 22px;
  text-align: left;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.92), rgba(239, 246, 255, 0.92)),
    #fff;
  box-shadow: 0 14px 28px rgba(15, 23, 42, 0.06);
}

.idea-card span {
  display: block;
  color: #0f766e;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.idea-card strong {
  display: block;
  margin-top: 8px;
  color: var(--assistant-ink);
  font-size: 15px;
  line-height: 1.35;
}

.assistant-messages {
  display: flex;
  flex-direction: column;
  gap: 14px;
  overflow-y: auto;
  min-height: 220px;
  padding: 18px 22px 14px;
}

.message-row {
  display: flex;
  align-items: flex-end;
  gap: 10px;
}

.message-row.user {
  justify-content: flex-end;
}

.message-row.user .message-avatar {
  order: 2;
  color: #fff;
  background: linear-gradient(135deg, #0f172a, #1d4ed8);
}

.message-row.user .message-main {
  align-items: flex-end;
}

.message-avatar {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 14px;
  color: var(--assistant-primary);
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.06em;
  background: linear-gradient(135deg, rgba(219, 234, 254, 0.95), rgba(224, 242, 254, 0.92));
}

.message-main {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  max-width: calc(100% - 46px);
}

.message-role {
  font-size: 11px;
  font-weight: 700;
  color: var(--assistant-muted);
}

.message-bubble {
  max-width: 100%;
  padding: 14px 16px;
  border-radius: 20px;
  white-space: pre-wrap;
  font-size: 14px;
  line-height: 1.7;
  box-shadow: 0 14px 28px rgba(148, 163, 184, 0.12);
}

.message-row.assistant .message-bubble {
  color: #16325f;
  border-top-left-radius: 8px;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.98), rgba(239, 246, 255, 0.96)),
    #fff;
}

.message-row.user .message-bubble {
  color: #fff;
  border-top-right-radius: 8px;
  background: linear-gradient(135deg, #0f172a, #1e40af);
}

.typing-bubble {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 74px;
}

.typing-bubble span {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.66);
  animation: typing 1s infinite ease-in-out;
}

.typing-bubble span:nth-child(2) {
  animation-delay: 0.12s;
}

.typing-bubble span:nth-child(3) {
  animation-delay: 0.24s;
}

.assistant-footer {
  padding: 16px 18px 20px;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.32), rgba(255, 255, 255, 0.92) 18%),
    rgba(255, 255, 255, 0.94);
}

.assistant-footer-head strong {
  display: block;
  color: var(--assistant-ink);
  font-size: 14px;
}

.assistant-footer-head small {
  display: block;
  margin-top: 4px;
  color: var(--assistant-muted);
  font-size: 12px;
  line-height: 1.5;
}

.assistant-suggestions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin: 14px 0;
}

.suggestion-chip {
  min-height: 62px;
  padding: 12px 14px;
  border: 1px solid rgba(191, 219, 254, 0.78);
  border-radius: 20px;
  text-align: left;
  color: var(--assistant-ink);
  font-size: 12px;
  line-height: 1.5;
  background:
    linear-gradient(135deg, rgba(239, 246, 255, 0.94), rgba(255, 255, 255, 0.98)),
    #fff;
}

.assistant-input-shell {
  padding: 12px;
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: 24px;
  background: rgba(248, 250, 252, 0.92);
}

.assistant-input-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 12px;
}

.assistant-shortcut {
  color: var(--assistant-muted);
  font-size: 11px;
}

.assistant-send {
  min-width: 116px;
  min-height: 44px;
  border: none;
  border-radius: 14px;
  background: linear-gradient(135deg, #1d4ed8, #06b6d4);
  box-shadow: 0 14px 28px rgba(37, 99, 235, 0.24);
}

:deep(.assistant-input-shell .el-textarea__inner) {
  min-height: 116px !important;
  padding: 16px;
  border: none;
  border-radius: 18px;
  color: var(--assistant-ink);
  font-size: 14px;
  line-height: 1.7;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: none;
}

:deep(.assistant-input-shell .el-textarea__inner:focus) {
  box-shadow: inset 0 0 0 1px rgba(59, 130, 246, 0.3);
}

.assistant-trigger {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 82px;
  height: 82px;
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 28px;
  color: #0f172a;
  background:
    radial-gradient(circle at top left, rgba(96, 165, 250, 0.22), transparent 34%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(241, 245, 249, 0.92));
  box-shadow:
    0 18px 36px rgba(15, 23, 42, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.84);
  animation: triggerFloat 2.8s ease-in-out infinite;
  backdrop-filter: blur(18px);
}

.assistant-trigger-icon {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 22px;
  color: #1d4ed8;
  background: linear-gradient(135deg, rgba(219, 234, 254, 0.92), rgba(224, 242, 254, 0.86));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.92),
    0 10px 24px rgba(37, 99, 235, 0.12);
  backdrop-filter: blur(10px);
}

.assistant-trigger-copy {
  display: none;
}

.assistant-trigger-pulse {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: #22c55e;
  box-shadow: 0 0 0 6px rgba(34, 197, 94, 0.14);
}

.assistant-panel-enter-active,
.assistant-panel-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.22s ease;
}

.assistant-panel-enter-from,
.assistant-panel-leave-to {
  opacity: 0;
  transform: translateY(14px) scale(0.97);
}

@keyframes typing {
  0%,
  80%,
  100% {
    transform: translateY(0);
    opacity: 0.35;
  }

  40% {
    transform: translateY(-4px);
    opacity: 1;
  }
}

@keyframes triggerFloat {
  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-3px);
  }
}

@media (max-width: 900px) {
  .assistant-panel {
    width: min(100vw - 20px, 440px);
  }

  .assistant-brand {
    grid-template-columns: 1fr;
  }

  .assistant-cover-card {
    min-height: 128px;
  }

  .assistant-ideas {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .ai-assistant {
    right: 12px;
    bottom: 92px;
  }

  .assistant-overlay {
    padding: 12px 12px 92px;
  }

  .assistant-overlay.fullscreen {
    padding: 8px;
  }

  .assistant-panel {
    width: min(100vw - 16px, 420px);
    height: min(760px, calc(100vh - 108px));
    border-radius: 26px;
  }

  .assistant-panel.fullscreen {
    border-radius: 24px;
  }

  .assistant-header,
  .assistant-ideas,
  .assistant-messages,
  .assistant-footer {
    padding-left: 16px;
    padding-right: 16px;
  }

  .assistant-messages {
    min-height: 320px;
    padding-top: 16px;
  }

  .assistant-brand-copy h2 {
    font-size: 25px;
  }

  .assistant-suggestions {
    grid-template-columns: 1fr;
  }

  .assistant-input-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .assistant-trigger {
    width: 74px;
    height: 74px;
  }
}
</style>
