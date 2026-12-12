<template>
  <view class="bubble link-bubble" @longpress="$emit('longpress', $event)" @click="open">
    <text class="title">{{ title }}</text>
    <text v-if="desc" class="desc">{{ desc }}</text>
    <text class="url">{{ url }}</text>
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'

export default {
  name: 'ChatMessageLink',
  props: {
    linkMsg: { type: Object, default: () => ({}) },
    isSelf: { type: Boolean, default: false },
  },
  emits: ['longpress'],
  setup(props) {
    const title = computed(() => String(props.linkMsg?.title || props.linkMsg?.url || '链接'))
    const desc = computed(() => String(props.linkMsg?.description || props.linkMsg?.desc || ''))
    const url = computed(() => String(props.linkMsg?.url || ''))

    const open = () => {
      const u = url.value.trim()
      if (!u) return
      const target = u.startsWith('http') ? u : `https://${u}`
      uni.navigateTo({
        url: `/pages/common/webview/webview?url=${encodeURIComponent(target)}`,
      })
    }

    return { title, desc, url, open }
  },
}
</script>

<style lang="less" scoped>
.link-bubble {
  max-width: 480rpx;

  .title {
    font-size: 28rpx;
    font-weight: 500;
    color: inherit;
  }

  .desc {
    display: block;
    margin-top: 8rpx;
    font-size: 24rpx;
    opacity: 0.8;
  }

  .url {
    display: block;
    margin-top: 8rpx;
    font-size: 22rpx;
    opacity: 0.65;
    word-break: break-all;
  }
}
</style>