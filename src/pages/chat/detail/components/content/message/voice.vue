<template>
  <view
    class="bubble voice-bubble"
    :style="{ width: bubbleWidthRpx + 'rpx' }"
    @click="togglePlay"
    @longpress="$emit('longpress', $event)"
  >
    <view class="voice-row" :class="{ self: isSelf }">
      <view v-if="!isSelf" class="voice-leading">
        <view class="wave" :class="{ playing: isPlaying }" />
        <view v-if="showUnplayedDot" class="unplayed-dot" />
      </view>
      <text class="duration">{{ durationLabel }}</text>
      <view v-if="isSelf" class="wave" :class="{ playing: isPlaying }" />
    </view>
  </view>
</template>

<script lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { previewOnlineFileApi } from '@/api/file'
import { useMessageMediaStore } from '@/pinia/messageMedia/messageMedia'

let sharedAudio: UniApp.InnerAudioContext | null = null
let sharedPlaybackId = ''

function stopShared() {
  if (sharedAudio) {
    sharedAudio.stop()
    sharedAudio.destroy()
    sharedAudio = null
    sharedPlaybackId = ''
  }
}

export default {
  name: 'ChatMessageVoice',
  props: {
    fileName: { type: String, default: '' },
    fileUrl: { type: String, default: '' },
    duration: { type: Number, default: 0 },
    messageId: { type: String, default: '' },
    isSelf: { type: Boolean, default: false },
  },
  emits: ['longpress'],
  setup(props) {
    const mediaStore = useMessageMediaStore()
    const { playedMessageIds } = storeToRefs(mediaStore)
    const isPlaying = ref(false)
    const playbackId = computed(() =>
      props.messageId || props.fileName || props.fileUrl || '',
    )

    const audioSrc = computed(() => {
      if (props.fileUrl?.startsWith('http')) return props.fileUrl
      if (props.fileName) return previewOnlineFileApi(props.fileName)
      return props.fileUrl
    })

    const durationSec = computed(() => {
      const d = Number(props.duration) || 0
      return d > 0 ? Math.min(Math.ceil(d), 60) : 1
    })

    const durationLabel = computed(() => `${durationSec.value}″`)

    const bubbleWidthRpx = computed(() => {
      const base = 160
      const extra = Math.min(durationSec.value * 12, 240)
      return base + extra
    })

    const showUnplayedDot = computed(() => {
      if (props.isSelf || !playbackId.value) return false
      const id = playbackId.value
      return !playedMessageIds.value.includes(id)
    })

    const syncPlayingState = () => {
      isPlaying.value =
        !!playbackId.value &&
        sharedPlaybackId === playbackId.value &&
        !!sharedAudio
    }

    const togglePlay = () => {
      const src = audioSrc.value
      const id = playbackId.value
      if (!src || !id) return

      if (isPlaying.value && sharedPlaybackId === id) {
        stopShared()
        isPlaying.value = false
        return
      }

      stopShared()
      sharedAudio = uni.createInnerAudioContext()
      sharedPlaybackId = id
      sharedAudio.src = src
      sharedAudio.onPlay(() => {
        isPlaying.value = true
        if (!props.isSelf && props.messageId) {
          mediaStore.mark(props.messageId)
        }
      })
      sharedAudio.onEnded(() => {
        isPlaying.value = false
        stopShared()
      })
      sharedAudio.onStop(() => {
        isPlaying.value = false
      })
      sharedAudio.onError(() => {
        isPlaying.value = false
        stopShared()
        uni.showToast({ title: '语音播放失败', icon: 'none' })
      })
      sharedAudio.play()
    }

    watch(playbackId, () => syncPlayingState())

    onBeforeUnmount(() => {
      if (sharedPlaybackId === playbackId.value) {
        stopShared()
      }
      isPlaying.value = false
    })

    return {
      isPlaying,
      durationLabel,
      bubbleWidthRpx,
      showUnplayedDot,
      togglePlay,
    }
  },
}
</script>

<style lang="less" scoped>
.voice-bubble {
  padding: 20rpx 28rpx;
  min-width: 160rpx;
}

.voice-row {
  display: flex;
  align-items: center;
  flex-direction: row;

  &.self {
    justify-content: flex-end;
  }
}

.voice-leading {
  position: relative;
  display: flex;
  align-items: center;
}

.unplayed-dot {
  position: absolute;
  top: -6rpx;
  right: -10rpx;
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: #ff4d4f;
}

.duration {
  font-size: 28rpx;
  color: inherit;
  margin: 0 12rpx;
}

.wave {
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.12);

  &.playing {
    background: rgba(255, 125, 69, 0.35);
  }
}
</style>