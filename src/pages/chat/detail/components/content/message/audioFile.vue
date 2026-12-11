<template>
  <view class="bubble audio-file-bubble" @longpress="$emit('longpress', $event)" @click="togglePlay">
    <view class="row">
      <view class="play-dot" :class="{ playing: isPlaying }" />
      <view class="meta">
        <text class="name">{{ displayName }}</text>
        <text v-if="durationLabel" class="sub">{{ durationLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { previewOnlineFileApi } from '@/api/file'

let sharedAudio: UniApp.InnerAudioContext | null = null
let sharedKey = ''

function stopShared() {
  if (sharedAudio) {
    sharedAudio.stop()
    sharedAudio.destroy()
    sharedAudio = null
    sharedKey = ''
  }
}

export default {
  name: 'ChatMessageAudioFile',
  props: {
    audioFileMsg: { type: Object, default: () => ({}) },
    isSelf: { type: Boolean, default: false },
  },
  emits: ['longpress'],
  setup(props) {
    const isPlaying = ref(false)
    const displayName = computed(() => {
      const m = props.audioFileMsg as { fileName?: string }
      return m.fileName || '音频文件'
    })
    const durationLabel = computed(() => {
      const d = Number((props.audioFileMsg as { duration?: number }).duration) || 0
      return d > 0 ? `${Math.ceil(d)}秒` : ''
    })

    const playbackKey = computed(() => {
      const m = props.audioFileMsg as { fileUrl?: string; fileName?: string }
      return m.fileUrl || m.fileName || ''
    })

    const audioSrc = computed(() => {
      const m = props.audioFileMsg as { fileUrl?: string; fileName?: string }
      if (m.fileUrl?.startsWith('http')) return m.fileUrl
      if (m.fileName) return previewOnlineFileApi(m.fileName)
      return ''
    })

    const togglePlay = () => {
      const src = audioSrc.value
      const key = playbackKey.value
      if (!src || !key) return
      if (isPlaying.value && sharedKey === key) {
        stopShared()
        isPlaying.value = false
        return
      }
      stopShared()
      sharedAudio = uni.createInnerAudioContext()
      sharedKey = key
      sharedAudio.src = src
      sharedAudio.onPlay(() => {
        isPlaying.value = true
      })
      sharedAudio.onEnded(() => {
        isPlaying.value = false
        stopShared()
      })
      sharedAudio.onError(() => {
        isPlaying.value = false
        stopShared()
        uni.showToast({ title: '播放失败', icon: 'none' })
      })
      sharedAudio.play()
    }

    onBeforeUnmount(() => {
      if (sharedKey === playbackKey.value) stopShared()
      isPlaying.value = false
    })

    return { isPlaying, displayName, durationLabel, togglePlay }
  },
}
</script>

<style lang="less" scoped>
.audio-file-bubble {
  max-width: 480rpx;
}

.row {
  display: flex;
  align-items: center;
}

.play-dot {
  width: 28rpx;
  height: 28rpx;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.15);
  margin-right: 16rpx;

  &.playing {
    background: rgba(255, 125, 69, 0.45);
  }
}

.meta {
  flex: 1;
  min-width: 0;
}

.name {
  display: block;
  font-size: 28rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sub {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  opacity: 0.7;
}
</style>