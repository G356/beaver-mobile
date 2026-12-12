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

import { useCallStore } from '@/pinia/call/call'
import { useFriendStore } from '@/pinia/friend/friend'
import { buildIncomingCallPageUrl } from '@/core/message/receivers/call/callNavigation'
import { isRealtimeCallSupported } from '@/core/message/receivers/call/callPolicy'

const openedIncomingRooms = new Set<string>()

function readTimestamp(value: unknown): number {
  if (typeof value === 'number') {
    return value > 9999999999 ? value : value * 1000
  }
  return Date.now()
}

export class CallReceiver {
  handleCallMessage(content: { data?: Record<string, unknown> }) {
    const data = content?.data
    if (!data) return

    let payload = data as Record<string, unknown>
    if (data.type === 'call_receive' && data.body) {
      payload = {
        ...(data.body as Record<string, unknown>),
        conversationId: data.conversationId,
      }
    }

    const type = String(payload.type || '')
    const store = useCallStore()

    switch (type) {
      case 'RTC_INVITE': {
        const roomId = String(payload.roomId || '')
        const conversationId = String(payload.conversationId || '')
        const callerId = String(payload.callerId || '')
        if (!roomId || !callerId) return

        const callTypeRaw = Number(payload.callType || 1)
        const callType = callTypeRaw === 2 ? 'group' : 'private'
        const callMode = Number(payload.callMode ?? payload.callType ?? 1)

        let callerName: string | undefined
        let callerAvatar: string | undefined
        const callerUserInfo = payload.callerUserInfo as Record<string, unknown> | undefined
        if (callerUserInfo) {
          callerName = callerUserInfo.nickName
            ? String(callerUserInfo.nickName)
            : callerUserInfo.nickname
              ? String(callerUserInfo.nickname)
              : undefined
          callerAvatar = callerUserInfo.avatar ? String(callerUserInfo.avatar) : undefined
        }

        store.addIncomingCall({
          roomId,
          conversationId,
          callerId,
          callType,
          callMode,
          callerName,
          callerAvatar,
          roomToken: payload.roomToken ? String(payload.roomToken) : undefined,
          liveKitUrl: payload.liveKitUrl ? String(payload.liveKitUrl) : undefined,
          timestamp: readTimestamp(payload.timestamp),
        })

        if (!callerName) {
          const friend = useFriendStore().getFriendByUserId(callerId)
          if (friend) {
            store.updateCallerInfo(
              roomId,
              friend.notice || friend.nickname,
              friend.fileName,
            )
          }
        }

        if (isRealtimeCallSupported()) {
          this.openIncomingPage(conversationId, roomId)
        }
        break
      }
      case 'RTC_ACCEPTED': {
        const roomId = String(payload.roomId || '')
        if (roomId) store.updateCallStatus(roomId, 'active')
        break
      }
      case 'RTC_HANGUP':
      case 'RTC_CANCEL':
      case 'RTC_REJECT': {
        const roomId = String(payload.roomId || '')
        if (roomId) {
          store.removeCall(roomId)
          openedIncomingRooms.delete(roomId)
        }
        break
      }
      default:
        break
    }
  }

  private openIncomingPage(conversationId: string, roomId: string) {
    if (openedIncomingRooms.has(roomId)) return
    openedIncomingRooms.add(roomId)
    setTimeout(() => {
      uni.navigateTo({
        url: buildIncomingCallPageUrl(conversationId, roomId),
        fail: () => {
          openedIncomingRooms.delete(roomId)
        },
        complete: () => {
          // 页面关闭后可再次弹出同一房间（少见）
          setTimeout(() => openedIncomingRooms.delete(roomId), 500)
        },
      })
    }, 80)
  }
}