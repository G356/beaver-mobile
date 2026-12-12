<template>
  <view class="content-img" @longpress="$emit('longpress', $event)">
    <view :style="{ width: imageSize.width + 'rpx', height: imageSize.height + 'rpx' }">
      <BeaverImage
        :file-name="fileName"
        class="img-msg"
        mode="aspectFit"
        @click="$emit('preview')"
        @load="$emit('load')"
      />
    </view>
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'
import BeaverImage from '@/component/ui/image/image.vue'

export default {
  name: 'ChatMessageImage',
  components: { BeaverImage },
  props: {
    fileName: { type: String, default: '' },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
  },
  emits: ['longpress', 'preview', 'load'],
  setup(props) {
    const imageSize = computed(() => {
      const ow = props.width
      const oh = props.height
      if (!ow || !oh) return { width: 400, height: 400 }
      const systemInfo = uni.getSystemInfoSync()
      const maxW = systemInfo.screenWidth * 0.6
      const maxH = systemInfo.screenHeight * 0.25
      if (ow <= maxW && oh <= maxH) {
        return { width: ow * 2, height: oh * 2 }
      }
      const scale = Math.min(maxW / ow, maxH / oh)
      return { width: ow * scale * 2, height: oh * scale * 2 }
    })
    return { imageSize }
  },
}
</script>

<style lang="less" scoped>
.content-img {
  border-radius: 20rpx;
  overflow: hidden;

  .img-msg {
    width: 100%;
    height: 100%;
  }
}
</style>