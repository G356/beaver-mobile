<template>
  <view v-if="incomingList.length" class="banner-stack">
    <view
      v-for="call in incomingList"
      :key="call.roomId"
      class="incoming-banner"
      @click="openIncoming(call)"
    >
      <view class="body">
        <text class="title">来电 · {{ label(call) }}</text>
        <text class="sub">{{ subtitle(call) }}</text>
      </view>
      <view class="actions">
        <view class="btn reject" @click.stop="reject(call)">拒绝</view>
        <view class="btn accept">接听</view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useCallStore } from '@/pinia/call/call'
import type { ICallListItem } from '@/pinia/call/call'
import { rejectCallApi } from '@/api/call'
import { buildIncomingCallPageUrl } from '@/utils/callNavigation'
import { useConversationStore } from '@/pinia/conversation/conversation'

export default {
  name: 'IncomingCallBanner',
  setup() {
    const callStore = useCallStore()
    const conversationStore = useConversationStore()
    const { incomingCalls } = storeToRefs(callStore)

    const incomingList = computed(() => incomingCalls.value)

    const label = (call: ICallListItem) => {
      if (call.callerName) return call.callerName
      const conv = conversationStore.getConversationInfo(call.conversationId)
      return conv?.nickname || '未知'
    }

    const subtitle = (call: ICallListItem) =>
      call.callMode === 2 ? '视频通话邀请' : '语音通话邀请'

    const openIncoming = (call: ICallListItem) => {
      uni.navigateTo({
        url: buildIncomingCallPageUrl(call.conversationId, call.roomId),
      })
    }

    const reject = async (call: ICallListItem) => {
      try {
        await rejectCallApi(call.roomId)
      } catch {
        // ignore
      }
      callStore.removeCall(call.roomId)
    }

    return { incomingList, label, subtitle, openIncoming, reject }
  },
}
</script>

<style lang="less" scoped>
.banner-stack {
  position: fixed;
  left: 24rpx;
  right: 24rpx;
  top: calc(var(--status-bar-height, 44px) + 12px);
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.incoming-banner {
  display: flex;
  align-items: center;
  padding: 24rpx 28rpx;
  background: linear-gradient(135deg, #e8f5e9, #c8e6c9);
  border-radius: 20rpx;
  box-shadow: 0 12rpx 40rpx rgba(0, 0, 0, 0.12);
}

.body {
  flex: 1;
  min-width: 0;
}

.title {
  font-size: 28rpx;
  color: #2e7d32;
  font-weight: 600;
}

.sub {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #558b2f;
}

.actions {
  display: flex;
  gap: 16rpx;
}

.btn {
  padding: 12rpx 24rpx;
  border-radius: 32rpx;
  font-size: 26rpx;

  &.reject {
    background: rgba(0, 0, 0, 0.06);
    color: #546e7a;
  }

  &.accept {
    background: #4caf50;
    color: #fff;
  }
}
</style>