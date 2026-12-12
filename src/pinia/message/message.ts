import { defineStore } from 'pinia'
import type { IMessage } from '@/types/ajax/chat'
import { MessageStatus, MessageType } from '@/types/store/message'
import { messageBusiness } from '@/core/business/chat/message'
import { messageSync } from '@/core/datasync/chat/messageSync'
import { chatMessageService } from '@/core/database/services/chat/message'
import { preloadFiles } from '@/utils/file/cache'
import Logger from '@/utils/logger/logger'

interface IConvPagination {
  hasMore: boolean
  loadingMore: boolean
}

const streamMeta = new Map<string, { lastSeq: number; done: boolean }>()

function streamMessageId(streamId: string) {
  return `stream:${streamId}`
}

export const useMessageStore = defineStore('useMessageStore', {
  state: () => ({
    chatHistory: new Map<string, IMessage[]>(),
    streamDrafts: new Map<string, IMessage[]>(),
    /** key: messageId */
    messageSendingStatus: new Map<string, MessageStatus>(),
    loadingStates: new Map<string, boolean>(),
    pagination: new Map<string, IConvPagination>(),
  }),

  getters: {
    getChatHistory: (state) => (conversationId: string) =>
      state.chatHistory.get(conversationId) || [],
    getStreamDrafts: (state) => (conversationId: string) =>
      [...(state.streamDrafts.get(conversationId) || [])],
  },

  actions: {
    reset() {
      this.chatHistory.clear()
      this.streamDrafts.clear()
      streamMeta.clear()
      this.messageSendingStatus.clear()
      this.loadingStates.clear()
      this.pagination.clear()
    },

    initPagination(conversationId: string) {
      const list = chatMessageService.list(conversationId)
      const minSeq = list.length ? Math.min(...list.map(m => m.seq)) : 0
      this.pagination.set(conversationId, {
        hasMore: minSeq > 1,
        loadingMore: false,
      })
    },

    loadFromLocal(conversationId: string) {
      const messages = messageBusiness.getUiMessages(conversationId)
      this.chatHistory.set(conversationId, messages)
      void this.preloadChatImages(conversationId, messages)
    },

    async openConversation(conversationId: string) {
      this.loadingStates.set(conversationId, true)
      try {
        this.loadFromLocal(conversationId)
        await messageSync.openConversation(conversationId)
        this.loadFromLocal(conversationId)
        this.initPagination(conversationId)
      } finally {
        this.loadingStates.set(conversationId, false)
      }
    },

    async loadMoreMessages(conversationId: string) {
      const page = this.pagination.get(conversationId) ?? {
        hasMore: true,
        loadingMore: false,
      }
      if (!page.hasMore || page.loadingMore) return
      this.pagination.set(conversationId, { ...page, loadingMore: true })
      try {
        const { hasMore } = await messageSync.loadOlderMessages(conversationId)
        this.loadFromLocal(conversationId)
        this.pagination.set(conversationId, { hasMore, loadingMore: false })
      } catch {
        this.pagination.set(conversationId, { ...page, loadingMore: false })
      }
    },

    getSendStatus(messageId: string): MessageStatus | undefined {
      return this.messageSendingStatus.get(messageId)
    },

    updateMessageSendStatus(messageId: string, status: MessageStatus) {
      this.messageSendingStatus.set(messageId, status)
      for (const [convId, list] of this.chatHistory) {
        const idx = list.findIndex(m => m.messageId === messageId)
        if (idx < 0) continue
        const hit = { ...list[idx] }
        if (status === MessageStatus.SENDING) hit.status = 0
        else if (status === MessageStatus.SENT) hit.status = 1
        else if (status === MessageStatus.FAILED) hit.status = 2
        const next = [...list]
        next[idx] = hit
        this.chatHistory.set(convId, next)
      }
    },

    findMessage(conversationId: string, messageId: string): IMessage | undefined {
      return (this.chatHistory.get(conversationId) || []).find(
        m => m.messageId === messageId,
      )
    },

    extractImagefileNames(messages: IMessage[]): string[] {
      return messages
        .filter(msg => msg.msg.type === 2 && msg.msg.imageMsg?.fileName)
        .map(msg => msg.msg.imageMsg!.fileName)
        .filter(Boolean)
    },

    async preloadChatImages(conversationId: string, messages: IMessage[]) {
      try {
        const names = this.extractImagefileNames(messages)
        if (names.length) {
          await preloadFiles(names)
        }
      } catch (error) {
        const logger = new Logger('消息管理')
        logger.error({
          text: '预加载聊天图片失败',
          data: { conversationId, error: error instanceof Error ? error.message : String(error) },
        })
      }
    },

    addMessage(conversationId: string, message: IMessage) {
      const history = this.chatHistory.get(conversationId) || []
      history.push(message)
      this.chatHistory.set(conversationId, history)
      messageBusiness.applyWsMessage({
        messageId: message.messageId,
        conversationId,
        id: message.id,
        msg: message.msg,
        sender: message.sender,
        create_at: message.create_at,
      })
    },

    mergeServerMessage(message: IMessage) {
      const list = this.chatHistory.get(message.conversationId) || []
      const idx = list.findIndex(m => m.messageId === message.messageId)
      if (idx >= 0) {
        list[idx] = message
      } else {
        list.push(message)
      }
      list.sort((a, b) => new Date(a.create_at).getTime() - new Date(b.create_at).getTime())
      this.chatHistory.set(message.conversationId, list)
    },

    applyStream(payload: {
      conversationId: string
      streamId: string
      senderId: string
      delta: string
      seq: number
      done: boolean
      event?: string
    }) {
      if (payload.event === 'client_tool') return
      const messageId = streamMessageId(payload.streamId)
      const meta = streamMeta.get(messageId) || { lastSeq: 0, done: false }
      if (payload.seq > 0 && payload.seq <= meta.lastSeq) {
        if (payload.done) meta.done = true
        streamMeta.set(messageId, meta)
        return
      }
      if (payload.seq > 0) meta.lastSeq = payload.seq
      if (payload.done) meta.done = true
      streamMeta.set(messageId, meta)

      const list = [...(this.streamDrafts.get(payload.conversationId) || [])]
      const existing = list.find(item => item.messageId === messageId)
      const prevText = existing?.msg?.textMsg?.content || ''
      const nextText = `${prevText}${payload.delta || ''}`
      const draft: IMessage = {
        id: 0,
        messageId,
        conversationId: payload.conversationId,
        seq: 0,
        msg: { type: MessageType.TEXT, textMsg: { content: nextText } },
        sender: {
          userId: payload.senderId,
          nickname: existing?.sender?.nickname || '',
          fileName: existing?.sender?.fileName || '',
        },
        create_at: existing?.create_at || new Date().toISOString(),
        status: 1,
      }
      const index = list.findIndex(item => item.messageId === messageId)
      if (index >= 0) list[index] = draft
      else list.push(draft)
      this.streamDrafts.set(payload.conversationId, list)
    },

    dropFinishedStreams(conversationId: string, senderId?: string) {
      if (!senderId) return
      const list = this.streamDrafts.get(conversationId)
      if (!list?.length) return
      const kept = list.filter(item => {
        const meta = streamMeta.get(item.messageId)
        if (!meta?.done || item.sender?.userId !== senderId) return true
        streamMeta.delete(item.messageId)
        return false
      })
      if (kept.length !== list.length) {
        this.streamDrafts.set(conversationId, kept)
      }
    },

    updateMessageStatus(id: number, status: MessageStatus) {
      this.messageSendingStatus.set(id.toString(), status)
    },

    clearConversationMessages(conversationId: string) {
      this.chatHistory.set(conversationId, [])
      this.streamDrafts.delete(conversationId)
    },
  },
})