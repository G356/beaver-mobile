<template>
  <view class="bubble text-bubble" @longpress="$emit('longpress', $event)">
    <text v-if="!useRichText" class="text">{{ content }}</text>
    <rich-text v-else :nodes="nodes" class="text rich" />
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'
import { buildTextRichHtml, textNeedsRichText } from './richText'

export default {
  name: 'ChatMessageText',
  props: {
    content: { type: String, default: '' },
    isSelf: { type: Boolean, default: false },
  },
  emits: ['longpress'],
  setup(props) {
    const useRichText = computed(() => textNeedsRichText(props.content))
    const nodes = computed(() => buildTextRichHtml(props.content, props.isSelf))
    return { nodes, useRichText }
  },
}
</script>

<style lang="less" scoped>
.text-bubble {
  .text {
    font-size: 30rpx;
    line-height: 42rpx;
    color: #333;
    word-break: break-word;
    white-space: pre-wrap;
  }

  .rich {
    display: block;
    word-break: break-word;
  }
}
</style>