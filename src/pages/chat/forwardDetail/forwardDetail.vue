<template>
  <BeaverLayout :title="pageTitle" :show-back="true" @back="goBack">
    <view v-if="loading" class="center">加载中...</view>
    <view v-else-if="error" class="center err">{{ error }}</view>
    <view v-else-if="!rows.length" class="center muted">暂无聊天记录</view>
    <scroll-view v-else scroll-y class="list">
      <view v-for="row in rows" :key="row.messageId" class="row">
        <BeaverImage :file-name="row.avatar" class="avatar" />
        <view class="body">
          <view class="meta">
            <text class="name">{{ row.nickname }}</text>
            <text class="time">{{ row.timeLabel }}</text>
          </view>
          <view class="bubble" :class="{ emoji: row.isEmoji }">
            <messageBody
              :message="row.msg"
              :message-id="row.messageId"
              :is-self="false"
            />
          </view>
        </view>
      </view>
    </scroll-view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import messageBody from '../detail/components/content/message/messageBody.vue'
import { getForwardDetailsApi } from '@/api/chat'
import { chatMessageItemToIMessage } from '@/core/business/chat/messageConvert'
import { MessageType } from '@/types/store/message'
import type { IMsg } from '@/types/ajax/chat'

interface IForwardRow {
  messageId: string
  nickname: string
  avatar: string
  timeLabel: string
  msg: IMsg
  isEmoji: boolean
}

function formatTime(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const h = d.getHours().toString().padStart(2, '0')
  const m = d.getMinutes().toString().padStart(2, '0')
  return `${h}:${m}`
}

export default {
  name: 'ChatForwardDetailPage',
  // 路由 query 里的 title 会作为 attrs 透传到根节点 BeaverLayout，覆盖同名的 title prop
  inheritAttrs: false,
  components: { BeaverLayout, BeaverImage, messageBody },
  setup() {
    const loading = ref(true)
    const error = ref('')
    const pageTitle = ref('聊天记录')
    const rows = ref<IForwardRow[]>([])

    const goBack = () => uni.navigateBack()

    onLoad((query) => {
      const recordId = String(query?.recordId || '')
      const title = query?.title ? decodeURIComponent(String(query.title)) : ''
      if (title) pageTitle.value = title
      if (!recordId) {
        loading.value = false
        error.value = '缺少 recordId'
        return
      }
      void loadDetail(recordId, title)
    })

    const loadDetail = async (recordId: string, fallbackTitle: string) => {
      loading.value = true
      error.value = ''
      try {
        const res = await getForwardDetailsApi({ recordId })
        if (res.code !== 0 || !res.result) {
          error.value = res.msg || '加载失败'
          return
        }
        if (res.result.title) pageTitle.value = res.result.title
        else if (fallbackTitle) pageTitle.value = fallbackTitle

        rows.value = (res.result.list || []).map((item) => {
          const im = chatMessageItemToIMessage(item)
          return {
            messageId: im.messageId,
            nickname: im.sender.nickname || '用户',
            avatar: im.sender.fileName || '',
            timeLabel: formatTime(im.create_at),
            msg: im.msg,
            isEmoji: Number(im.msg?.type) === MessageType.EMOJI,
          }
        })
      } catch {
        error.value = '网络异常'
      } finally {
        loading.value = false
      }
    }

    return {
      loading,
      error,
      pageTitle,
      rows,
      goBack,
    }
  },
}
</script>

<style lang="less" scoped>
.center {
  padding: 80rpx 32rpx;
  text-align: center;
  font-size: 28rpx;
  color: #636e72;
}

.err {
  color: #e17055;
}

.muted {
  color: #b2bec3;
}

.list {
  height: calc(100vh - 88px);
  padding: 32rpx;
  box-sizing: border-box;
}

.row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 40rpx;
}

.avatar {
  width: 64rpx;
  height: 64rpx;
  border-radius: 12rpx;
  flex-shrink: 0;
}

.body {
  flex: 1;
  min-width: 0;
  margin-left: 16rpx;
}

.meta {
  display: flex;
  align-items: center;
  margin-bottom: 8rpx;
}

.name {
  font-size: 24rpx;
  color: #636e72;
}

.time {
  margin-left: 16rpx;
  font-size: 22rpx;
  color: #b2bec3;
}

.bubble {
  display: inline-block;
  max-width: 100%;
  padding: 20rpx 24rpx;
  background: #f9fafb;
  border-radius: 24rpx;

  &.emoji {
    padding: 0;
    background: transparent;
  }

  :deep(.bubble) {
    background: transparent;
    padding: 0;
    max-width: 100%;

    &::before {
      display: none;
    }
  }
}
</style>