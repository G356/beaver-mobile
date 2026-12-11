<template>
  <view class="bubble text-bubble" @longpress="$emit('longpress', $event)">
    <rich-text :nodes="nodes" class="text" />
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'
import { buildEmojiRichHtml } from './richText'

export default {
  name: 'ChatMessageText',
  props: {
    content: { type: String, default: '' },
    isSelf: { type: Boolean, default: false },
  },
  emits: ['longpress'],
  setup(props) {
    const nodes = computed(() => buildEmojiRichHtml(props.content))
    return { nodes }
  },
}
</script>

<style lang="less" scoped>
.text-bubble {
  .text {
    font-size: 30rpx;
    line-height: 1.4;
    color: #333;
  }
}
</style>