<template>
  <BeaverLayout :title="title" :show-back="true" @back="hangup">
    <view class="body">
      <!-- #ifdef H5 -->
      <view v-if="isVideo" class="video-stage">
        <video ref="remoteVideoRef" class="remote-video" autoplay playsinline />
        <video ref="localVideoRef" class="local-video" autoplay muted playsinline />
      </view>
      <view ref="remoteAudioRef" class="audio-root" />
      <!-- #endif -->
      <text v-if="connected && durationLabel" class="timer">{{ durationLabel }}</text>
      <text class="hint">{{ statusText }}</text>
      <!-- #ifdef H5 -->
      <view v-if="connected" class="tool-row">
        <view class="tool-btn" @click="toggleMic">{{ micOn ? '麦克风开' : '麦克风关' }}</view>
        <view v-if="isVideo" class="tool-btn" @click="toggleCam">{{ camOn ? '摄像头开' : '摄像头关' }}</view>
        <view v-if="isGroup" class="tool-btn" @click="inviteMembers">邀请</view>
      </view>
      <!-- #endif -->
      <view class="hangup-btn" @click="hangup">挂断</view>
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { onLoad, onUnload } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/layout/layout.vue'
import { endCallApi, inviteParticipantsApi } from '@/api/call'
import { useUserStore } from '@/pinia/user/user'

export default {
  name: 'CallRoomPage',
  components: { BeaverLayout },
  setup() {
    const userStore = useUserStore()
    const title = ref('通话')
    const roomId = ref('')
    const roomToken = ref('')
    const liveKitUrl = ref('')
    const conversationId = ref('')
    const isGroup = ref(false)
    const isVideo = ref(false)
    const statusText = ref('正在连接…')
    const connected = ref(false)
    const micOn = ref(true)
    const camOn = ref(true)
    const durationSec = ref(0)
    const remoteVideoRef = ref<HTMLVideoElement | null>(null)
    const localVideoRef = ref<HTMLVideoElement | null>(null)
    const remoteAudioRef = ref<HTMLElement | null>(null)

    let durationTimer: ReturnType<typeof setInterval> | null = null

    const durationLabel = computed(() => {
      const m = Math.floor(durationSec.value / 60)
      const s = durationSec.value % 60
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    })

    const startDuration = () => {
      stopDuration()
      durationTimer = setInterval(() => {
        durationSec.value += 1
      }, 1000)
    }

    const stopDuration = () => {
      if (durationTimer) {
        clearInterval(durationTimer)
        durationTimer = null
      }
    }

    const connectMedia = async () => {
      // #ifdef H5
      if (!liveKitUrl.value || !roomToken.value) {
        statusText.value = '缺少 LiveKit 连接参数'
        return
      }
      try {
        const { joinLiveKitCall } = await import('@/core/call/liveKitH5')
        await joinLiveKitCall({
          liveKitUrl: liveKitUrl.value,
          roomToken: roomToken.value,
          enableVideo: isVideo.value,
          remoteAudioMount: remoteAudioRef.value || undefined,
          localVideoMount: localVideoRef.value || undefined,
          remoteVideoMount: remoteVideoRef.value || undefined,
          onConnected: () => {
            connected.value = true
            statusText.value = isVideo.value ? '视频通话中' : '语音通话中'
            startDuration()
          },
          onDisconnected: () => {
            connected.value = false
            statusText.value = '连接已断开'
            stopDuration()
          },
        })
      } catch (e) {
        console.error(e)
        statusText.value = '媒体连接失败'
      }
      // #endif
      // #ifndef H5
      if (liveKitUrl.value && roomId.value) {
        statusText.value = '当前端请使用 H5 体验音视频（小程序需另行接入）'
      } else {
        statusText.value = '等待媒体连接'
      }
      // #endif
    }

    onLoad((query) => {
      const mode = String(query?.callType || 'audio')
      isVideo.value = mode === 'video'
      title.value = isVideo.value ? '视频通话' : '语音通话'
      roomId.value = String(query?.roomId || '')
      roomToken.value = decodeURIComponent(String(query?.roomToken || ''))
      liveKitUrl.value = decodeURIComponent(String(query?.liveKitUrl || ''))
      conversationId.value = decodeURIComponent(String(query?.conversationId || ''))
      isGroup.value = String(query?.isGroup || '') === '1'
      nextTick(() => {
        void connectMedia()
      })
    })

    const inviteMembers = () => {
      if (!roomId.value || !isGroup.value) return
      const selfId = userStore.userInfo?.userId || ''
      uni.navigateTo({
        url: `/pages/common/selectFriend/selectFriend?title=${encodeURIComponent('邀请参会')}&disabled=${encodeURIComponent(JSON.stringify(selfId ? [selfId] : []))}`,
        events: {
          selected: async (list: { userId: string }[]) => {
            const userIds = list.map(x => x.userId).filter(id => id && id !== selfId)
            if (!userIds.length) return
            try {
              const res = await inviteParticipantsApi({ roomId: roomId.value, userIds })
              if (res.code === 0) {
                uni.showToast({ title: '已邀请', icon: 'success' })
              } else {
                uni.showToast({ title: res.msg || '邀请失败', icon: 'none' })
              }
            } catch {
              uni.showToast({ title: '邀请失败', icon: 'none' })
            }
          },
        },
      })
    }

    const hangup = async () => {
      stopDuration()
      // #ifdef H5
      try {
        const { leaveLiveKitCall } = await import('@/core/call/liveKitH5')
        await leaveLiveKitCall()
      } catch {
        // ignore
      }
      // #endif
      if (roomId.value) {
        try {
          await endCallApi({ roomId: roomId.value })
        } catch {
          // ignore
        }
      }
      uni.navigateBack()
    }

    const toggleMic = async () => {
      // #ifdef H5
      micOn.value = !micOn.value
      const { toggleLiveKitMic } = await import('@/core/call/liveKitH5')
      toggleLiveKitMic(micOn.value)
      // #endif
    }

    const toggleCam = async () => {
      // #ifdef H5
      camOn.value = !camOn.value
      const { toggleLiveKitCamera } = await import('@/core/call/liveKitH5')
      toggleLiveKitCamera(camOn.value)
      // #endif
    }

    onBeforeUnmount(() => {
      stopDuration()
    })

    onUnload(() => {
      stopDuration()
      // #ifdef H5
      void import('@/core/call/liveKitH5').then(m => m.leaveLiveKitCall())
      // #endif
      if (roomId.value) {
        void endCallApi({ roomId: roomId.value })
      }
    })

    return {
      title,
      roomId,
      statusText,
      isVideo,
      isGroup,
      connected,
      micOn,
      camOn,
      durationLabel,
      remoteVideoRef,
      localVideoRef,
      remoteAudioRef,
      hangup,
      toggleMic,
      toggleCam,
      inviteMembers,
    }
  },
}
</script>

<style lang="less" scoped>
.body {
  padding: 48rpx 48rpx 80rpx;
  text-align: center;
}

.video-stage {
  position: relative;
  width: 100%;
  height: 420rpx;
  margin-bottom: 32rpx;
  border-radius: 16rpx;
  overflow: hidden;
  background: #2d3436;
}

.remote-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.local-video {
  position: absolute;
  right: 16rpx;
  bottom: 16rpx;
  width: 200rpx;
  height: 280rpx;
  object-fit: cover;
  border-radius: 12rpx;
  background: #636e72;
}

.audio-root {
  display: none;
}

.timer {
  display: block;
  font-size: 40rpx;
  font-weight: 600;
  color: #2d3436;
  margin-bottom: 16rpx;
}

.hint {
  font-size: 32rpx;
  color: #2d3436;
}

.sub {
  display: block;
  margin-top: 24rpx;
  font-size: 24rpx;
  color: #b2bec3;
}

.tool-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16rpx;
  margin-top: 40rpx;
}

.tool-btn {
  padding: 16rpx 28rpx;
  font-size: 26rpx;
  color: #2d3436;
  background: #f1f2f6;
  border-radius: 40rpx;
}

.hangup-btn {
  margin: 80rpx auto 0;
  width: 200rpx;
  line-height: 88rpx;
  border-radius: 44rpx;
  background: #ff5252;
  color: #fff;
  font-size: 30rpx;
}
</style>