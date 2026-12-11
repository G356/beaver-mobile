<template>
  <view class="recalled-row">
    <text class="recalled-text">{{ label }}</text>
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'

export default {
  name: 'ChatMessageRecalled',
  props: {
    isSelf: { type: Boolean, default: false },
  },
  setup(props) {
    const label = computed(() =>
      props.isSelf ? '你撤回了一条消息' : '对方撤回了一条消息',
    )
    return { label }
  },
}
</script>

<style lang="less" scoped>
.recalled-row {
  width: 100%;
  display: flex;
  justify-content: center;
  padding: 16rpx 0;
}

.recalled-text {
  font-size: 24rpx;
  color: #b2bec3;
}
</style>