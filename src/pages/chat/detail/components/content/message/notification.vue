<template>
  <view class="notification-row">
    <view class="notification-pill">
      <text class="notification-text">{{ text }}</text>
    </view>
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'
import { formatChatNotificationText } from '@/core/business/chat/chatNotificationText'

export default {
  name: 'ChatMessageNotification',
  props: {
    message: { type: Object, default: () => ({}) },
    msgPreview: { type: String, default: '' },
  },
  setup(props) {
    const text = computed(() =>
      formatChatNotificationText(
        props.message as Record<string, unknown>,
        props.msgPreview,
      ),
    )
    return { text }
  },
}
</script>

<style lang="less" scoped>
.notification-row {
  width: 100%;
  display: flex;
  justify-content: center;
  padding: 16rpx 32rpx;
  box-sizing: border-box;
}

.notification-pill {
  max-width: 90%;
  padding: 8rpx 24rpx;
  background: #f1f2f6;
  border-radius: 8rpx;
}

.notification-text {
  font-size: 24rpx;
  color: #b2bec3;
  line-height: 1.5;
  text-align: center;
}
</style>