<template>
  <text
    v-if="badge"
    class="chat-type-badge"
    :style="{ color: badge.color, backgroundColor: badge.background }"
  >{{ badge.text }}</text>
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
import { ChatType } from '@/core/business/chat/conversation'

interface IChatTypeBadgeConfig {
  text: string
  color: string
  background: string
}

/** 会话类型 → 展示配置（对齐 beaver-desktop ChatTypeBadge），未配置的类型不显示标识 */
const CHAT_TYPE_BADGES: Record<number, IChatTypeBadgeConfig> = {
  [ChatType.CIRCLE]: { text: '圈子', color: '#16A34A', background: '#E8F8EF' },
  [ChatType.DIGITAL]: { text: '数字伙伴', color: '#7C3AED', background: '#F3E4FF' },
  [ChatType.BOT]: { text: '机器人', color: '#2563EB', background: '#E8F0FF' },
}

export default {
  name: 'ChatTypeBadge',
  props: {
    chatType: {
      type: Number,
      default: 0,
    },
  },
  setup(props) {
    const badge = computed(() => CHAT_TYPE_BADGES[props.chatType] || null)
    return { badge }
  },
}
</script>

<style lang="less" scoped>
.chat-type-badge {
  flex-shrink: 0;
  height: 36rpx;
  padding: 0 12rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  font-weight: 600;
  line-height: 36rpx;
  white-space: nowrap;
}
</style>
