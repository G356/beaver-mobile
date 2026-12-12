<template>
  <BeaverLayout :title="title" :show-back="true" @back="leave">
    <view class="body">
      <text class="hint">{{ statusText }}</text>
      <view class="hangup-btn" @click="leave">返回</view>
    </view>
  </BeaverLayout>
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

import { ref } from 'vue'
import { onLoad, onUnload } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import { endCallApi } from '@/api/call'
import {
  isRealtimeCallSupported,
  REALTIME_CALL_DISABLED_TIP,
} from '@/core/message/receivers/call/callPolicy'

export default {
  name: 'CallRoomPage',
  components: { BeaverLayout },
  setup() {
    const title = ref('通话')
    const statusText = ref(REALTIME_CALL_DISABLED_TIP)
    const roomId = ref('')

    const hangupRemote = async () => {
      if (!roomId.value) return
      try {
        await endCallApi({ roomId: roomId.value })
      } catch {
        // ignore
      }
    }

    const leave = () => {
      void hangupRemote()
      uni.navigateBack()
    }

    onLoad((query) => {
      const mode = String(query?.callType || 'audio')
      title.value = mode === 'video' ? '视频通话' : '语音通话'
      roomId.value = String(query?.roomId || '')
      if (isRealtimeCallSupported()) {
        statusText.value = '正在连接…'
      } else {
        statusText.value = REALTIME_CALL_DISABLED_TIP
      }
    })

    onUnload(() => {
      void hangupRemote()
    })

    return { title, statusText, leave }
  },
}
</script>

<style lang="less" scoped>
.body {
  padding: 80rpx 48rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 48rpx;
}

.hint {
  font-size: 30rpx;
  color: #636e72;
  text-align: center;
  line-height: 1.6;
}

.hangup-btn {
  padding: 24rpx 64rpx;
  border-radius: 48rpx;
  background: #ff5252;
  color: #fff;
  font-size: 30rpx;
}
</style>