<template>
  <view class="bubble call-bubble" @longpress="$emit('longpress', $event)">
    <text class="call-icon">📞</text>
    <text class="call-text">{{ label }}</text>
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'

export default {
  name: 'ChatMessageCall',
  props: {
    callMsg: { type: Object, default: () => ({}) },
    isSelf: { type: Boolean, default: false },
  },
  emits: ['longpress'],
  setup(props) {
    const label = computed(() => {
      const c = props.callMsg as { callType?: number; status?: number; duration?: number }
      const video = c.callType === 2
      const prefix = video ? '视频通话' : '语音通话'
      const status = Number(c.status)
      if (status === 2 && c.duration) {
        return `${prefix} ${c.duration}秒`
      }
      if (status === 3) return `${prefix} 未接听`
      if (status === 4) return `${prefix} 已拒绝`
      if (status === 5) return `${prefix} 已取消`
      return prefix
    })
    return { label }
  },
}
</script>

<style lang="less" scoped>
.call-bubble {
  display: flex;
  align-items: center;
  flex-direction: row;
}

.call-icon {
  font-size: 32rpx;
  margin-right: 12rpx;
}

.call-text {
  font-size: 28rpx;
}
</style>