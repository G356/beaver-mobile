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
import { v4 as uuidv4 } from 'uuid'
import {
  listAgentConversationsApi,
  listAgentMessagesApi,
  sendAgentMessageApi,
} from '@/api/agent'
import type { IAgentConversationItem, IAgentMessageItem } from '@/types/api/agent'
import type { IChatMessageStreamBody } from '@/types/ws/stream'

export interface IAgentUiMessage extends IAgentMessageItem {
  streaming?: boolean
}

interface IPendingStream {
  topicId: string
  assistantId: string
}

export const useAiStore = defineStore('useAiStore', {
  state: () => ({
    conversations: [] as IAgentConversationItem[],
    activeTopicId: '',
    activeConversationId: '',
    messages: [] as IAgentUiMessage[],
    sending: false,
    loading: false,
    pendingStreams: {} as Record<string, IPendingStream>,
  }),

  getters: {
    activeTitle(state): string {
      const hit = state.conversations.find(
        c => c.latestTopicId === state.activeTopicId || c.conversationId === state.activeConversationId,
      )
      return hit?.title || 'AI 助手'
    },
    hasStreamingAssistant(state): boolean {
      return state.messages.some(m => m.role === 'assistant' && m.streaming)
    },
  },

  actions: {
    reset() {
      this.conversations = []
      this.activeTopicId = ''
      this.activeConversationId = ''
      this.messages = []
      this.sending = false
      this.loading = false
      this.pendingStreams = {}
    },

    handlesStreamConversation(conversationId: string): boolean {
      if (!conversationId) return false
      if (this.activeConversationId === conversationId) return true
      return Boolean(this.pendingStreams[conversationId])
    },

    async refreshConversations() {
      const res = await listAgentConversationsApi()
      if (res.code === 0 && res.result?.list) {
        this.conversations = res.result.list
      }
      return res.code === 0
    },

    async openThread(topicId: string, conversationId = '') {
      this.activeTopicId = topicId
      this.activeConversationId = conversationId
      if (!topicId) {
        this.messages = []
        return
      }
      this.loading = true
      try {
        const res = await listAgentMessagesApi(topicId)
        if (res.code === 0) {
          this.messages = (res.result?.list || []).map(m => ({ ...m, streaming: false }))
        }
      } finally {
        this.loading = false
      }
    },

    registerPendingStream(conversationId: string, topicId: string, assistantId: string) {
      this.pendingStreams = {
        ...this.pendingStreams,
        [conversationId]: { topicId, assistantId },
      }
    },

    clearPendingStream(conversationId: string) {
      const next = { ...this.pendingStreams }
      delete next[conversationId]
      this.pendingStreams = next
    },

    appendAssistantDelta(assistantId: string, delta: string) {
      if (!delta) return
      const idx = this.messages.findIndex(m => m.messageId === assistantId)
      if (idx < 0) return
      const hit = this.messages[idx]
      this.messages = [
        ...this.messages.slice(0, idx),
        { ...hit, text: `${hit.text || ''}${delta}` },
        ...this.messages.slice(idx + 1),
      ]
    },

    finishAssistant(assistantId: string, fallback?: string) {
      const idx = this.messages.findIndex(m => m.messageId === assistantId)
      if (idx < 0) return
      const hit = this.messages[idx]
      this.messages = [
        ...this.messages.slice(0, idx),
        {
          ...hit,
          text: hit.text || fallback || '…',
          streaming: false,
        },
        ...this.messages.slice(idx + 1),
      ]
    },

    onStream(conversationId: string, body: IChatMessageStreamBody) {
      let pending = this.pendingStreams[conversationId]
      if (!pending && this.activeConversationId === conversationId) {
        let assistant = [...this.messages].reverse().find(m => m.role === 'assistant' && m.streaming)
        if (!assistant) {
          assistant = {
            messageId: `stream-${body.streamId}`,
            role: 'assistant',
            text: '',
            createdAt: Date.now(),
            streaming: true,
          }
          this.messages = [...this.messages, assistant]
        }
        pending = { topicId: this.activeTopicId, assistantId: assistant.messageId }
        this.registerPendingStream(conversationId, pending.topicId, pending.assistantId)
      }
      if (!pending) return

      const event = body.event || (body.done ? 'done' : 'delta')
      const delta = body.delta || ''

      if (event === 'delta' || (!event && delta)) {
        this.appendAssistantDelta(pending.assistantId, delta)
        return
      }
      if (event === 'error') {
        this.finishAssistant(pending.assistantId, delta || '生成失败')
        this.clearPendingStream(conversationId)
        void this.syncThreadAfterStream(pending.topicId, conversationId)
        return
      }
      if (event === 'done' || body.done) {
        this.finishAssistant(pending.assistantId)
        this.clearPendingStream(conversationId)
        void this.syncThreadAfterStream(pending.topicId, conversationId)
      }
    },

    async syncThreadAfterStream(topicId: string, conversationId: string) {
      const res = await listAgentMessagesApi(topicId)
      if (res.code === 0 && res.result?.list?.length) {
        this.messages = res.result.list.map(m => ({ ...m, streaming: false }))
      }
      await this.refreshConversations()
      if (conversationId) {
        this.activeConversationId = conversationId
      }
    },

    pushOptimisticTurn(userText: string, assistantId: string) {
      const now = Date.now()
      this.messages = [
        ...this.messages,
        {
          messageId: `local-user-${now}`,
          role: 'user',
          text: userText,
          createdAt: now,
          streaming: false,
        },
        {
          messageId: assistantId,
          role: 'assistant',
          text: '',
          createdAt: now + 1,
          streaming: true,
        },
      ]
    },

    async startTask(text: string) {
      const content = text.trim()
      if (!content || this.sending) return false
      this.sending = true
      const assistantId = `stream-assistant-${uuidv4()}`
      try {
        const res = await sendAgentMessageApi({
          parts: [{ type: 'text', text: content }],
          clientMsgId: uuidv4(),
        })
        if (res.code !== 0) return false
        const { conversationId, topicId } = res.result
        await this.refreshConversations()
        await this.openThread(topicId, conversationId)
        this.pushOptimisticTurn(content, assistantId)
        this.registerPendingStream(conversationId, topicId, assistantId)
        return true
      } finally {
        this.sending = false
      }
    },

    async reply(text: string) {
      const content = text.trim()
      if (!content || this.sending || !this.activeTopicId) return false
      this.sending = true
      const assistantId = `stream-assistant-${uuidv4()}`
      try {
        const res = await sendAgentMessageApi({
          conversationId: this.activeConversationId,
          topicId: this.activeTopicId,
          parts: [{ type: 'text', text: content }],
          clientMsgId: uuidv4(),
        })
        if (res.code !== 0) return false
        const conversationId = res.result.conversationId || this.activeConversationId
        this.pushOptimisticTurn(content, assistantId)
        this.registerPendingStream(conversationId, this.activeTopicId, assistantId)
        return true
      } finally {
        this.sending = false
      }
    },

    backToHome() {
      this.activeTopicId = ''
      this.activeConversationId = ''
      this.messages = []
    },
  },
})