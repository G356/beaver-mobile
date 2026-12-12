<template>
  <view v-if="displayCalls.length" class="banner-stack">
    <view
      v-for="call in displayCalls"
      :key="call.roomId"
      class="incoming-banner"
      :class="{ active: call.status !== 'incoming' }"
      @click="onTap(call)"
    >
      <template v-if="call.status === 'incoming'">
        <view class="body">
          <text class="title">来电 · {{ label(call) }}</text>
          <text class="sub">{{ subtitle(call) }}</text>
        </view>
        <view class="actions">
          <view class="btn reject" @click.stop="reject(call)">拒绝</view>
          <view class="btn accept">接听</view>
        </view>
      </template>
      <text v-else class="active-line">{{ label(call) }} 正在通话中</text>
    </view>
  </view>
</template>

<script lang="ts">
/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-uniapp
 * https://github.com/beaver-im/beaver-uniapp
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the MIT License.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useCallStore } from '@/pinia/call/call'
import type { ICallListItem } from '@/pinia/call/call'
import { rejectCallApi } from '@/api/call'
import { buildIncomingCallPageUrl } from '@/core/message/receivers/call/callNavigation'
import {
  isRealtimeCallSupported,
  REALTIME_CALL_DISABLED_TIP,
} from '@/core/message/receivers/call/callPolicy'
import { useConversationStore } from '@/pinia/conversation/conversation'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'IncomingCallBanner',
  setup() {
    const callStore = useCallStore()
    const conversationStore = useConversationStore()
    const { incomingCalls, activeCalls } = storeToRefs(callStore)

    const displayCalls = computed(() => [...incomingCalls.value, ...activeCalls.value])

    const label = (call: ICallListItem) => {
      if (call.callType === 'group') {
        const conv = conversationStore.getConversationInfo(call.conversationId)
        if (conv?.nickname) return conv.nickname
        return '群组通话'
      }
      if (call.callerName) return call.callerName
      const conv = conversationStore.getConversationInfo(call.conversationId)
      return conv?.nickname || '未知用户'
    }

    const subtitle = (call: ICallListItem) =>
      call.callMode === 2 ? '视频通话邀请' : '语音通话邀请'

    const openIncoming = (call: ICallListItem) => {
      uni.navigateTo({
        url: buildIncomingCallPageUrl(call.conversationId, call.roomId),
      })
    }

    const onTap = (call: ICallListItem) => {
      if (!isRealtimeCallSupported()) {
        showToast(REALTIME_CALL_DISABLED_TIP, 2000, 'none')
        return
      }
      if (call.status === 'incoming') {
        openIncoming(call)
      }
    }

    const reject = async (call: ICallListItem) => {
      try {
        await rejectCallApi(call.roomId)
      } catch {
        // ignore
      }
      callStore.removeCall(call.roomId)
    }

    return { displayCalls, label, subtitle, onTap, reject }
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

  &.active {
    justify-content: center;
    padding: 20rpx 28rpx;
    box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.08);
  }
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

.active-line {
  font-size: 26rpx;
  color: #2e7d32;
  font-weight: 500;
  text-align: center;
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