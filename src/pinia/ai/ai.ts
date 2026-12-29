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
import { v4 as uuidv4 } from 'uuid'
import {
  listAgentConversationsApi,
  listAgentMessagesApi,
  listAgentModelsApi,
  listAgentTopicsApi,
  sendAgentMessageApi,
} from '@/api/agent'
import type { IAgentConversationItem, IAgentModelItem } from '@/types/api/agent'
import { getDevicesApi, type IDeviceInfo } from '@/api/auth'
import type { IAiArtifact, IAiSpace, IAiToolStep } from '@/types/ai/chat'
import type { IChatMessageStreamBody } from '@/types/ws/stream'
import { applyLgEvent, lgPayloadFromStreamBody } from '@/pages/ai/home/utils/toolEvent'

export interface IAgentUiMessage extends IAgentMessageItem {
  streaming?: boolean
  tools?: IAiToolStep[]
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
    artifacts: [] as IAiArtifact[],
    activeArtifactId: '',
    models: [] as IAgentModelItem[],
    selectedModelId: '',
    selectedModelSource: '',
    desktops: [] as IDeviceInfo[],
    computer: null as IDeviceInfo | null,
    spaces: [] as IAiSpace[],
    draftWorkspaceId: '',
    activeWorkspaceId: '',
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
    activeArtifact(state): IAiArtifact | null {
      if (!state.activeArtifactId) return null
      return state.artifacts.find(a => a.id === state.activeArtifactId) ?? null
    },
    cloudMode(state): boolean {
      return !state.computer
    },
    selectedModelLabel(state): string {
      const hit = state.models.find(
        m => m.modelId === state.selectedModelId && m.source === state.selectedModelSource,
      )
      if (hit?.name) return hit.name
      if (state.selectedModelId) return state.selectedModelId
      return '自动'
    },
    modeChipLabel(state): string {
      if (state.computer) {
        return state.computer.deviceName || '已连电脑'
      }
      return '云上'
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
      this.artifacts = []
      this.activeArtifactId = ''
      this.models = []
      this.selectedModelId = ''
      this.selectedModelSource = ''
      this.desktops = []
      this.computer = null
      this.spaces = []
      this.draftWorkspaceId = ''
      this.activeWorkspaceId = ''
    },

    workspacePathOf(workspaceId: string): string {
      if (!workspaceId) return ''
      const hit = this.spaces.find(s => s.id === workspaceId)
      return hit?.path ?? ''
    },

    buildSendExtras(workspaceIdOverride?: string) {
      const workspaceId = workspaceIdOverride ?? this.activeWorkspaceId ?? this.draftWorkspaceId
      return {
        module: 'workspace',
        targetDeviceId: this.computer?.deviceId ?? '',
        workspaceId,
        workspacePath: this.workspacePathOf(workspaceId),
        modelId: this.selectedModelId,
        modelSource: this.selectedModelSource,
      }
    },

    focusSpace(workspaceId: string) {
      this.draftWorkspaceId = workspaceId
      this.activeTopicId = ''
      this.activeConversationId = ''
      this.messages = []
      this.artifacts = []
      this.activeArtifactId = ''
    },

    async loadModels() {
      const res = await listAgentModelsApi()
      if (res.code !== 0 || !res.result) return false
      const all = [...(res.result.official || []), ...(res.result.custom || [])]
      const exists = (id: string, src: string) =>
        all.some(m => m.modelId === id && m.source === src)
      let pickId = this.selectedModelId
      let pickSrc = this.selectedModelSource
      if (!exists(pickId, pickSrc)) {
        const auto = all.find(m => m.modelId === 'auto' && m.source === 'official')
        if (auto) {
          pickId = 'auto'
          pickSrc = 'official'
        } else if (all.length) {
          pickId = all[0].modelId
          pickSrc = all[0].source
        } else {
          pickId = ''
          pickSrc = ''
        }
      }
      this.models = all
      this.selectedModelId = pickId
      this.selectedModelSource = pickSrc
      return true
    },

    selectModel(source: string, modelId: string) {
      const ok = this.models.some(m => m.modelId === modelId && m.source === source)
      if (!ok) return
      this.selectedModelId = modelId
      this.selectedModelSource = source
    },

    async loadDesktops() {
      const res = await getDevicesApi()
      if (res.code !== 0 || !res.result?.devices) return false
      const list = res.result.devices.filter(d => d.deviceType === 'desktop')
      this.desktops = list
      if (!this.computer) return true
      const fresh = list.find(d => d.deviceId === this.computer?.deviceId)
      if (!fresh || !fresh.isOnline) {
        this.computer = null
      } else {
        this.computer = fresh
      }
      return true
    },

    async refreshRemote() {
      const desks = await this.loadDesktops()
      const models = await this.loadModels()
      const catalog = await this.refreshConversations()
      return desks && models && catalog
    },

    selectComputer(device: IDeviceInfo | null) {
      this.computer = device
    },

    addArtifact(artifact: IAiArtifact) {
      let list = [...this.artifacts]
      if (artifact.path) {
        const idx = list.findIndex(a => a.path === artifact.path)
        if (idx >= 0) {
          list[idx] = artifact
        } else {
          list.push(artifact)
        }
      } else if (artifact.type === 'html') {
        const idx = list.findIndex(a => a.type === 'html')
        if (idx >= 0) {
          list[idx] = artifact
        } else {
          list.push(artifact)
        }
      } else {
        list.push(artifact)
      }
      this.artifacts = list
      this.activeArtifactId = artifact.id
    },

    setActiveArtifact(id: string) {
      this.activeArtifactId = id
    },

    openArtifactByPath(path: string): boolean {
      const hit = this.artifacts.find(a => a.path === path)
      if (!hit) return false
      this.activeArtifactId = hit.id
      return true
    },

    handlesStreamConversation(conversationId: string): boolean {
      if (!conversationId) return false
      if (this.activeConversationId === conversationId) return true
      return Boolean(this.pendingStreams[conversationId])
    },

    async refreshConversations() {
      const res = await listAgentConversationsApi()
      if (res.code === 0 && res.result?.list) {
        this.conversations = res.result.list.filter(item => {
          if (item.workspaceId) return true
          if (!item.module || item.module === 'workspace') return true
          return false
        })
        const raw = res.result.workspaces ?? []
        this.spaces = raw
          .filter(w => w.workspaceId)
          .map(w => ({
            id: w.workspaceId,
            deviceId: w.deviceId,
            name: w.name || '空间',
            path: w.path || '',
          }))
      }
      return res.code === 0
    },

    async resolveTopicId(conversationId: string): Promise<string> {
      if (!conversationId) return ''
      const res = await listAgentTopicsApi(conversationId)
      if (res.code !== 0 || !res.result?.list?.length) return ''
      return res.result.list[0].topicId || ''
    },

    async openThread(topicId: string, conversationId = '') {
      this.draftWorkspaceId = ''
      const conv = this.conversations.find(c => c.conversationId === conversationId)
      this.activeWorkspaceId = conv?.workspaceId ?? ''

      let resolvedTopicId = topicId
      if (!resolvedTopicId && conversationId) {
        resolvedTopicId = await this.resolveTopicId(conversationId)
      }

      this.activeTopicId = resolvedTopicId
      this.activeConversationId = conversationId
      if (!resolvedTopicId) {
        this.messages = []
        this.artifacts = []
        this.activeArtifactId = ''
        return
      }
      this.artifacts = []
      this.activeArtifactId = ''
      this.loading = true
      try {
        const res = await listAgentMessagesApi(resolvedTopicId)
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
            tools: [],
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
      if (event === 'lg') {
        this.applyLgToAssistant(pending.assistantId, body)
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

    applyLgToAssistant(assistantId: string, body: IChatMessageStreamBody) {
      const payload = lgPayloadFromStreamBody(body)
      const idx = this.messages.findIndex(m => m.messageId === assistantId)
      if (idx < 0) return
      const hit = this.messages[idx]
      const tools = hit.tools ?? []
      const applied = applyLgEvent(tools, payload)
      this.messages = [
        ...this.messages.slice(0, idx),
        { ...hit, tools: applied.tools },
        ...this.messages.slice(idx + 1),
      ]
      if (applied.artifact) {
        this.addArtifact(applied.artifact)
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
      void this.loadModels()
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
          tools: [],
        },
      ]
    },

    async startTask(text: string) {
      const content = text.trim()
      if (!content || this.sending) return false
      this.sending = true
      const assistantId = `stream-assistant-${uuidv4()}`
      try {
        const workspaceId = this.computer ? this.draftWorkspaceId : ''
        const res = await sendAgentMessageApi({
          parts: [{ type: 'text', text: content }],
          clientMsgId: uuidv4(),
          ...this.buildSendExtras(workspaceId),
        })
        if (res.code !== 0) return false
        const { conversationId, topicId } = res.result
        await this.refreshConversations()
        this.draftWorkspaceId = ''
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
          ...this.buildSendExtras(),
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
      this.activeWorkspaceId = ''
      this.messages = []
      this.artifacts = []
      this.activeArtifactId = ''
    },

    newCloudTask() {
      this.selectComputer(null)
      this.draftWorkspaceId = ''
      this.backToHome()
    },

    newComputerTask() {
      if (!this.computer) return false
      this.backToHome()
      return true
    },
  },
})