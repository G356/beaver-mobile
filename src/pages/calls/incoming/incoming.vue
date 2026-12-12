<template>
  <view class="page">
    <view v-if="loading" class="center">连接中…</view>
    <view v-else-if="error" class="center">
      <text class="err">{{ error }}</text>
      <view class="ghost-btn" @click="goBack">返回</view>
    </view>
    <view v-else class="body">
      <BeaverAvatar
        v-if="callerAvatar || conversationId"
        :file-name="callerAvatar"
        :user-id="callerId"
        class="avatar"
      />
      <text class="name">{{ displayName }}</text>
      <text class="hint">{{ callHint }}</text>
      <text class="countdown">{{ countdown }}s</text>
      <view class="actions">
        <view class="round reject" @click="reject">
          <text>拒绝</text>
        </view>
        <view class="round accept" @click="accept">
          <text>接听</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { ref, computed, onBeforeUnmount } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { acceptCallApi, getCallInfoApi, rejectCallApi } from '@/api/call'
import { useCallStore } from '@/pinia/call/call'
import { useConversationStore } from '@/pinia/conversation/conversation'
import { BeaverAvatar } from '@/component'
import { buildCallRoomPageUrl } from '@/core/message/receivers/call/callNavigation'
import {
  isRealtimeCallSupported,
  REALTIME_CALL_DISABLED_TIP,
} from '@/core/message/receivers/call/callPolicy'

export default {
  name: 'CallIncomingPage',
  components: { BeaverAvatar },
  setup() {
    const callStore = useCallStore()
    const conversationStore = useConversationStore()

    const conversationId = ref('')
    const roomId = ref('')
    const callerId = ref('')
    const callerAvatar = ref('')
    const callerName = ref('')
    const callMode = ref(1)
    const loading = ref(true)
    const error = ref('')
    const countdown = ref(30)
    const callInfo = ref<{ roomToken: string; liveKitUrl: string } | null>(null)

    let timer: ReturnType<typeof setInterval> | null = null

    const displayName = computed(() => {
      if (callerName.value) return callerName.value
      const conv = conversationStore.getConversationInfo(conversationId.value)
      return conv?.nickname || '未知来电'
    })

    const callHint = computed(() =>
      callMode.value === 2 ? '邀请你视频通话' : '邀请你语音通话',
    )

    const startCountdown = () => {
      timer = setInterval(() => {
        if (countdown.value <= 1) {
          void reject()
          return
        }
        countdown.value -= 1
      }, 1000)
    }

    const stopCountdown = () => {
      if (timer) {
        clearInterval(timer)
        timer = null
      }
    }

    const loadInfo = async () => {
      loading.value = true
      error.value = ''
      try {
        const hit = callStore.calls.find(c => c.roomId === roomId.value)
        if (hit) {
          callerId.value = hit.callerId
          callerName.value = hit.callerName || ''
          callerAvatar.value = hit.callerAvatar || ''
          callMode.value = hit.callMode
        }
        const res = await getCallInfoApi(roomId.value)
        if (res.code !== 0 || !res.result) {
          error.value = res.msg || '无法获取通话信息'
          return
        }
        const info = res.result
        callInfo.value = {
          roomToken: info.roomToken || hit?.roomToken || '',
          liveKitUrl: info.liveKitUrl || hit?.liveKitUrl || '',
        }
        if (info.callerName) callerName.value = info.callerName
        if (info.callerAvatar) callerAvatar.value = info.callerAvatar
        if (info.callType === 'video') callMode.value = 2
        startCountdown()
      } catch {
        error.value = '加载失败'
      } finally {
        loading.value = false
      }
    }

    onLoad((query) => {
      conversationId.value = decodeURIComponent(String(query?.conversationId || ''))
      roomId.value = decodeURIComponent(String(query?.roomId || ''))
      if (!roomId.value) {
        error.value = '无效来电'
        loading.value = false
        return
      }
      void loadInfo()
    })

    const goBack = () => {
      uni.navigateBack()
    }

    const reject = async () => {
      stopCountdown()
      try {
        await rejectCallApi(roomId.value)
      } catch {
        // ignore
      }
      callStore.removeCall(roomId.value)
      goBack()
    }

    const accept = async () => {
      if (!isRealtimeCallSupported()) {
        uni.showToast({ title: REALTIME_CALL_DISABLED_TIP, icon: 'none' })
        return
      }
      stopCountdown()
      try {
        await acceptCallApi(roomId.value)
      } catch {
        uni.showToast({ title: '接听失败', icon: 'none' })
        return
      }
      const token = callInfo.value?.roomToken || ''
      const liveKitUrl = callInfo.value?.liveKitUrl || ''
      callStore.removeCall(roomId.value)
      uni.redirectTo({
        url: buildCallRoomPageUrl(
          { roomId: roomId.value, roomToken: token, liveKitUrl },
          callMode.value === 2 ? 'video' : 'audio',
          {
            conversationId: conversationId.value,
            isGroup: conversationId.value.startsWith('group_'),
          },
        ),
      })
    }

    onBeforeUnmount(() => {
      stopCountdown()
    })

    return {
      loading,
      error,
      conversationId,
      callerId,
      callerAvatar,
      displayName,
      callHint,
      countdown,
      accept,
      reject,
      goBack,
    }
  },
}
</script>

<style lang="less" scoped>
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, #1a1f2e 0%, #0d1117 100%);
  padding-top: calc(var(--status-bar-height, 44px) + 80rpx);
}

.center {
  padding: 200rpx 48rpx;
  text-align: center;
  color: rgba(255, 255, 255, 0.75);
}

.err {
  display: block;
  margin-bottom: 32rpx;
}

.ghost-btn {
  display: inline-block;
  padding: 16rpx 40rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.35);
  border-radius: 40rpx;
  color: #fff;
}

.body {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 48rpx;
}

.avatar {
  width: 200rpx;
  height: 200rpx;
  border-radius: 50%;
  overflow: hidden;
  margin-bottom: 40rpx;
}

.name {
  font-size: 44rpx;
  color: #fff;
  font-weight: 600;
}

.hint {
  margin-top: 16rpx;
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.65);
}

.countdown {
  margin-top: 48rpx;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.45);
}

.actions {
  position: fixed;
  left: 0;
  right: 0;
  bottom: calc(120rpx + env(safe-area-inset-bottom));
  display: flex;
  justify-content: center;
  gap: 120rpx;
}

.round {
  width: 140rpx;
  height: 140rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  color: #fff;

  &.reject {
    background: #ff5252;
  }

  &.accept {
    background: #4caf50;
  }
}
</style>