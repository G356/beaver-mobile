<template>
  <view class="md-wrap">
    <rich-text v-if="nodes" :nodes="nodes" class="md-body" />
    <text v-else class="md-placeholder">{{ placeholder }}</text>
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'
import { renderMarkdownHtml } from '@/pages/chat/detail/components/content/message/richText'

export default {
  name: 'AiMarkdownMessage',
  props: {
    text: { type: String, default: '' },
    streaming: { type: Boolean, default: false },
  },
  setup(props) {
    const placeholder = computed(() =>
      props.streaming && !props.text.trim() ? '正在思考…' : '',
    )
    const nodes = computed(() => {
      const t = props.text.trim()
      if (!t && props.streaming) return ''
      if (!t) return ''
      return renderMarkdownHtml(t + (props.streaming ? '▍' : ''), false)
    })
    return { nodes, placeholder }
  },
}
</script>

<style lang="less" scoped>
.md-wrap {
  font-size: 28rpx;
  line-height: 1.55;
  color: #2d3436;
  word-break: break-word;
}

.md-placeholder {
  color: #b2bec3;
  font-size: 28rpx;
}

.md-body {
  display: block;
}
</style>