/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-uniapp
 * https://github.com/beaver-im/beaver-uniapp
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 Apache-2.0 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the Apache License, Version 2.0.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

import { defineStore } from 'pinia'
import { chatMessageMediaService } from '@/core/database/services/chat/messageMedia'
import { markMessageMediaApi } from '@/api/chat'

export const useMessageMediaStore = defineStore('messageMediaStore', {
  state: () => ({
    playedMessageIds: [] as string[],
    hydrated: false,
  }),

  getters: {
    isPlayed: (state) => (messageId: string) => {
      if (!messageId) return false
      return state.playedMessageIds.includes(messageId)
    },
  },

  actions: {
    reset() {
      this.playedMessageIds = []
      this.hydrated = false
    },

    loadFromLocal() {
      this.playedMessageIds = chatMessageMediaService.listMessageIds()
      this.hydrated = true
    },

    merge(ids: string[]) {
      if (!ids.length) return
      const set = new Set(this.playedMessageIds)
      ids.forEach(id => {
        if (id) set.add(id)
      })
      this.playedMessageIds = Array.from(set)
    },

    mark(messageId: string, localOnly = false) {
      if (!messageId || this.isPlayed(messageId)) return
      this.playedMessageIds = [...this.playedMessageIds, messageId]
      chatMessageMediaService.addMessageIds([messageId])
      if (!localOnly && !messageId.startsWith('voice-url:')) {
        void markMessageMediaApi({ messageIds: [messageId] })
      }
    },
  },
})