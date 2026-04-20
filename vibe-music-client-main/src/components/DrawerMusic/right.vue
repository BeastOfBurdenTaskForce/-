<script setup lang="ts">
import type { SongDetail } from '@/api/interface'
import coverImg from '@/assets/cover.png'
import { addSongComment, deleteComment, getSongDetail, likeComment } from '@/api/system'
import { UserStore } from '@/stores/modules/user'
import { formatNumber } from '@/utils'
import { ElMessage } from 'element-plus'
import { computed, inject, ref, type Ref } from 'vue'

const songDetail = inject<Ref<SongDetail | null>>('songDetail')
const userStore = UserStore()

const currentUsername = computed(() => userStore.userInfo?.username || '')
const commentContent = ref('')
const maxLength = 180

const comments = computed(() => {
  if (!songDetail.value?.comments) {
    return []
  }
  return [...songDetail.value.comments].sort((a, b) => b.commentId - a.commentId)
})

const refreshSongDetail = async (songId: number) => {
  const detailRes = await getSongDetail(songId)
  if (detailRes.code === 0 && detailRes.data) {
    songDetail.value = detailRes.data as unknown as SongDetail
  }
}

const handleComment = async () => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    return
  }

  if (!commentContent.value.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }

  try {
    const songId = songDetail.value?.songId
    if (!songId) {
      return
    }

    const res = await addSongComment({
      songId,
      content: commentContent.value.trim(),
    })

    if (res.code !== 0) {
      ElMessage.error('评论发布失败')
      return
    }

    ElMessage.success('评论发布成功')
    commentContent.value = ''
    await refreshSongDetail(songId)
  } catch {
    ElMessage.error('评论发布失败')
  }
}

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

const handleLike = async (comment: any) => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    return
  }

  try {
    const res = await likeComment(comment.commentId)
    if (res.code !== 0) {
      ElMessage.error('点赞失败')
      return
    }

    if (songDetail.value?.comments) {
      songDetail.value = {
        ...songDetail.value,
        comments: songDetail.value.comments.map((item) =>
          item.commentId === comment.commentId
            ? { ...item, likeCount: item.likeCount + 1 }
            : item
        ),
      }
    }

    ElMessage.success('点赞成功')
  } catch {
    ElMessage.error('点赞失败')
  }
}

const handleDelete = async (comment: any) => {
  try {
    const res = await deleteComment(comment.commentId)
    if (res.code !== 0) {
      ElMessage.error('删除失败')
      return
    }

    ElMessage.success('删除成功')
    if (songDetail.value?.songId) {
      await refreshSongDetail(songDetail.value.songId)
    }
  } catch {
    ElMessage.error('删除失败')
  }
}

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement
  target.src = coverImg
}
</script>

<template>
  <div class="mr-16 h-full overflow-y-auto p-6">
    <div v-if="songDetail" class="space-y-6">
      <div class="space-y-2">
        <h3 class="text-xl font-semibold text-primary-foreground">歌曲信息</h3>
        <div class="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
          <div>
            <span class="text-primary-foreground">专辑：</span>
            {{ songDetail.album }}
          </div>
          <div>
            <span class="text-primary-foreground">发行时间：</span>
            {{ formatDate(songDetail.releaseTime) }}
          </div>
        </div>
      </div>

      <div class="space-y-4">
        <h3 class="mt-12 text-xl font-semibold text-primary-foreground">
          评论（{{ formatNumber(songDetail.comments?.length || 0) }}）
        </h3>

        <div class="mb-4">
          <div class="flex items-start gap-3">
            <div class="flex-1">
              <el-input
                v-model="commentContent"
                type="textarea"
                :rows="4"
                :maxlength="maxLength"
                placeholder="说点什么吧"
                resize="none"
                show-word-limit
              />
              <div class="mt-4 flex items-center justify-end">
                <button
                  class="rounded-full bg-primary px-6 py-1.5 text-sm text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                  :disabled="!commentContent.trim()"
                  @click="handleComment"
                >
                  发布
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="comments.length > 0" class="space-y-4">
          <template v-for="comment in comments" :key="comment.commentId">
            <div class="group flex gap-3">
              <div class="mt-0.5 h-10 w-10 flex-shrink-0 overflow-hidden rounded-full">
                <img
                  :src="comment.userAvatar || coverImg"
                  alt="avatar"
                  class="h-full w-full object-cover"
                  @error="handleImageError"
                />
              </div>
              <div class="flex-1">
                <div class="flex items-center gap-2">
                  <span class="text-sm font-medium text-blue-500">{{ comment.username }}</span>
                </div>
                <p class="mt-1 mb-2 text-sm">{{ comment.content }}</p>
                <div class="flex items-center justify-between text-sm text-gray-400">
                  <span class="text-xs">{{ comment.createTime }}</span>
                  <div class="flex items-center gap-4">
                    <button
                      v-if="comment.username === currentUsername"
                      class="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 hover:text-red-500"
                      @click="handleDelete(comment)"
                    >
                      <icon-material-symbols:delete-outline />
                      <span>删除</span>
                    </button>
                    <button class="flex items-center gap-1 hover:text-gray-600" @click="handleLike(comment)">
                      <span>{{ formatNumber(comment.likeCount) }}</span>
                      <icon-material-symbols:thumb-up />
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div class="border-b border-gray-300/70"></div>
          </template>
        </div>

        <div v-else class="py-8 text-center text-gray-500">
          <p>暂无评论，快来抢沙发吧</p>
        </div>
      </div>
    </div>

    <div v-else class="flex h-full items-center justify-center">
      <el-empty description="暂无歌曲信息" />
    </div>
  </div>
</template>

<style scoped>
.el-button {
  --el-button-hover-text-color: var(--el-color-primary);
  --el-button-hover-bg-color: transparent;
}

:deep(.el-input__wrapper) {
  border-radius: 8px;
}

:deep(.el-textarea__inner) {
  border-radius: 12px !important;
}
</style>
