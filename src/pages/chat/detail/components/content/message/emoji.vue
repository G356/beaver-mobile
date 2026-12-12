<template>
  <view class="content-emoji" @longpress="$emit('longpress', $event)">
    <BeaverImage
      :file-name="fileName"
      class="emoji-msg"
      mode="aspectFit"
      @click="$emit('preview')"
    />
  </view>
</template>

<script lang="ts">
import BeaverImage from '@/component/ui/image/image.vue'

export default {
  name: 'ChatMessageEmoji',
  components: { BeaverImage },
  props: {
    fileName: { type: String, default: '' },
  },
  emits: ['longpress', 'preview'],
}
</script>

<style lang="less" scoped>
.content-emoji {
  border-radius: 20rpx;
  overflow: hidden;
  max-width: 200rpx;

  .emoji-msg {
    width: 120rpx;
    height: 120rpx;
  }
}
</style>