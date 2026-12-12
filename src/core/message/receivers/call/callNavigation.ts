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

import type { ICallInfoRes } from '@/api/call'

export function buildIncomingCallPageUrl(conversationId: string, roomId: string): string {
  return `/pages/calls/incoming/incoming?conversationId=${encodeURIComponent(conversationId)}&roomId=${encodeURIComponent(roomId)}`
}

export function buildCallRoomPageUrl(
  info: Pick<ICallInfoRes, 'roomId' | 'roomToken' | 'liveKitUrl'>,
  callType: 'audio' | 'video',
  extra?: { conversationId?: string; isGroup?: boolean },
): string {
  const q = [
    `roomId=${encodeURIComponent(info.roomId)}`,
    `roomToken=${encodeURIComponent(info.roomToken || '')}`,
    `liveKitUrl=${encodeURIComponent(info.liveKitUrl || '')}`,
    `callType=${callType}`,
  ]
  if (extra?.conversationId) {
    q.push(`conversationId=${encodeURIComponent(extra.conversationId)}`)
  }
  if (extra?.isGroup) {
    q.push('isGroup=1')
  }
  return `/pages/calls/room/room?${q.join('&')}`
}