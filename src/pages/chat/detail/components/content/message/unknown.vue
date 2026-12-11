<template>
  <view class="bubble text-bubble" @longpress="$emit('longpress', $event)">
    <text class="text">未知消息</text>
  </view>
</template>

<script lang="ts">
export default {
  name: 'ChatMessageUnknown',
  emits: ['longpress'],
}
</script>

<style lang="less" scoped>
.text {
  font-size: 28rpx;
  color: #636e72;
}
</style>