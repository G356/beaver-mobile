<template>
  <view class="content-video" @longpress="$emit('longpress', $event)" @click="playVideo">
    <view :style="{ width: displaySize.width + 'rpx', height: displaySize.height + 'rpx' }" class="thumb-wrap">
      <BeaverImage
        v-if="thumbKey"
        :file-name="thumbKey"
        class="thumb"
        mode="aspectFill"
      />
      <view v-else class="thumb placeholder" />
      <view class="play-mask">
        <text class="play-icon">▶</text>
        <text v-if="durationLabel" class="dur">{{ durationLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'
import BeaverImage from '@/component/ui/image/image.vue'
import { previewOnlineFileApi } from '@/api/file'

export default {
  name: 'ChatMessageVideo',
  components: { BeaverImage },
  props: {
    fileName: { type: String, default: '' },
    fileUrl: { type: String, default: '' },
    thumbnailUrl: { type: String, default: '' },
    thumbnailFileName: { type: String, default: '' },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    duration: { type: Number, default: 0 },
  },
  emits: ['longpress'],
  setup(props) {
    const thumbKey = computed(() => props.thumbnailFileName || props.thumbnailUrl || '')

    const displaySize = computed(() => {
      const ow = props.width || 320
      const oh = props.height || 240
      const systemInfo = uni.getSystemInfoSync()
      const maxW = systemInfo.screenWidth * 0.6
      const maxH = systemInfo.screenHeight * 0.25
      const scale = Math.min(1, maxW / ow, maxH / oh)
      return { width: ow * scale * 2, height: oh * scale * 2 }
    })

    const durationLabel = computed(() => {
      const d = Number(props.duration) || 0
      if (!d) return ''
      const m = Math.floor(d / 60)
      const s = Math.floor(d % 60)
      return m > 0 ? `${m}:${s.toString().padStart(2, '0')}` : `0:${s.toString().padStart(2, '0')}`
    })

    const resolveVideoUrl = () => {
      if (props.fileUrl?.startsWith('http')) return props.fileUrl
      if (props.fileName) return previewOnlineFileApi(props.fileName)
      return ''
    }

    const playVideo = () => {
      const url = resolveVideoUrl()
      if (!url) {
        uni.showToast({ title: '无法播放视频', icon: 'none' })
        return
      }
      // #ifdef H5
      if (typeof globalThis !== 'undefined' && 'open' in globalThis) {
        ;(globalThis as Window).open(url, '_blank')
      }
      // #endif
      // #ifndef H5
      uni.previewMedia({ sources: [{ url, type: 'video' }] })
      // #endif
    }

    return { thumbKey, displaySize, durationLabel, playVideo }
  },
}
</script>

<style lang="less" scoped>
.content-video {
  border-radius: 16rpx;
  overflow: hidden;
}

.thumb-wrap {
  position: relative;
  background: #dfe6e9;
}

.thumb {
  width: 100%;
  height: 100%;
}

.placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #b2bec3, #dfe6e9);
}

.play-mask {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.25);
}

.play-icon {
  font-size: 48rpx;
  color: #fff;
}

.dur {
  position: absolute;
  right: 12rpx;
  bottom: 12rpx;
  font-size: 22rpx;
  color: #fff;
}
</style>