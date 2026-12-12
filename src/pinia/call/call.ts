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

import { defineStore } from 'pinia'

export type CallListStatus = 'incoming' | 'calling' | 'active'

export interface ICallListItem {
  roomId: string
  conversationId: string
  callerId: string
  callType: 'private' | 'group'
  callMode: number
  callerName?: string
  callerAvatar?: string
  status: CallListStatus
  roomToken?: string
  liveKitUrl?: string
  timestamp: number
}

export const useCallStore = defineStore('callStore', {
  state: () => ({
    calls: [] as ICallListItem[],
  }),

  getters: {
    incomingCalls: state => state.calls.filter(c => c.status === 'incoming'),
    activeCalls: state =>
      state.calls.filter(c => c.status === 'active' || c.status === 'calling'),
    primaryIncoming(): ICallListItem | null {
      const list = this.incomingCalls
      return list.length ? list[list.length - 1] : null
    },
  },

  actions: {
    reset() {
      this.calls = []
    },

    hasCall(roomId: string) {
      return this.calls.some(c => c.roomId === roomId)
    },

    addIncomingCall(payload: {
      roomId: string
      conversationId: string
      callerId: string
      callType: 'private' | 'group'
      callMode: number
      callerName?: string
      callerAvatar?: string
      roomToken?: string
      liveKitUrl?: string
      timestamp?: number
    }) {
      if (!payload.roomId || this.hasCall(payload.roomId)) return
      this.calls = [
        ...this.calls,
        {
          roomId: payload.roomId,
          conversationId: payload.conversationId,
          callerId: payload.callerId,
          callType: payload.callType,
          callMode: payload.callMode,
          callerName: payload.callerName,
          callerAvatar: payload.callerAvatar,
          status: 'incoming',
          roomToken: payload.roomToken,
          liveKitUrl: payload.liveKitUrl,
          timestamp: payload.timestamp ?? Date.now(),
        },
      ]
    },

    updateCallerInfo(roomId: string, name?: string, avatar?: string) {
      this.calls = this.calls.map(c => {
        if (c.roomId !== roomId) return c
        return {
          ...c,
          callerName: name || c.callerName,
          callerAvatar: avatar || c.callerAvatar,
        }
      })
    },

    updateCallStatus(roomId: string, status: CallListStatus) {
      this.calls = this.calls.map(c => (c.roomId === roomId ? { ...c, status } : c))
    },

    removeCall(roomId: string) {
      this.calls = this.calls.filter(c => c.roomId !== roomId)
    },

    /** @deprecated 兼容旧逻辑 */
    dismissIncoming() {
      const hit = this.primaryIncoming
      if (hit) this.removeCall(hit.roomId)
    },
  },
})