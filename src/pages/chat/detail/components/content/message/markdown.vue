<template>
  <view class="bubble markdown-bubble" @longpress="$emit('longpress', $event)">
    <text v-if="title" class="md-title">{{ title }}</text>
    <rich-text v-if="bodyNodes" :nodes="bodyNodes" class="md-body" />
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'
import { renderMarkdownHtml } from './richText'

export default {
  name: 'ChatMessageMarkdown',
  props: {
    markdownMsg: { type: Object, default: () => ({}) },
    isSelf: { type: Boolean, default: false },
  },
  emits: ['longpress'],
  setup(props) {
    const title = computed(() => String(props.markdownMsg?.title || ''))
    const content = computed(() => String(props.markdownMsg?.content || ''))
    const bodyNodes = computed(() => renderMarkdownHtml(content.value, props.isSelf))
    return { title, bodyNodes }
  },
}
</script>

<style lang="less" scoped>
.markdown-bubble {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  max-width: 520rpx;
}

.md-title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  margin-bottom: 12rpx;
}

.md-body {
  display: block;
  font-size: 28rpx;
  line-height: 1.55;
  word-break: break-word;
}
</style>