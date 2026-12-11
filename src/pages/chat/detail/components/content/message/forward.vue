<template>
  <view class="bubble forward-bubble" @longpress="$emit('longpress', $event)" @click="onTap">
    <text class="title">{{ title }}</text>
    <text class="count">{{ countLabel }}</text>
    <view class="divider" />
    <text class="footer">聊天记录</text>
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'

export default {
  name: 'ChatMessageForward',
  props: {
    forwardMsg: { type: Object, default: () => ({}) },
    isSelf: { type: Boolean, default: false },
  },
  emits: ['longpress'],
  setup(props) {
    const title = computed(() => String(props.forwardMsg?.title || '聊天记录'))
    const countLabel = computed(() => {
      const n = Number(props.forwardMsg?.count) || 0
      return `${n} 条消息`
    })

    const onTap = () => {
      const recordId = String(props.forwardMsg?.recordId || '')
      if (!recordId) {
        uni.showToast({ title: '无法打开聊天记录', icon: 'none' })
        return
      }
      const title = encodeURIComponent(String(props.forwardMsg?.title || '聊天记录'))
      uni.navigateTo({
        url: `/pages/chat/forwardDetail/forwardDetail?recordId=${encodeURIComponent(recordId)}&title=${title}`,
      })
    }

    return { title, countLabel, onTap }
  },
}
</script>

<style lang="less" scoped>
.forward-bubble {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  max-width: 480rpx;
}

.title {
  font-size: 28rpx;
  font-weight: 500;
}

.count {
  margin-top: 12rpx;
  font-size: 24rpx;
  opacity: 0.75;
}

.divider {
  height: 2rpx;
  margin: 16rpx 0 12rpx;
  background: rgba(0, 0, 0, 0.06);
}

.footer {
  font-size: 22rpx;
  opacity: 0.55;
}
</style>