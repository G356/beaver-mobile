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

import { StorageUtil } from '@/utils/storage/storageUtil'
import type { IChatMentionTarget } from '@/types/ajax/chat'

export interface IChatDraftReplyTarget {
  messageId: string
  senderName: string
  originMsg: Record<string, unknown>
}

export interface IChatDraftPayload {
  text: string
  replyTarget?: IChatDraftReplyTarget | null
  mentions?: IChatMentionTarget[]
}

function draftKey(userId: string, conversationId: string) {
  return `chat_draft_${userId}_${conversationId}`
}

function normalizeDraftText(value: unknown): string {
  if (typeof value === 'string') return value
  return ''
}

function normalizeMentions(value: unknown): IChatMentionTarget[] {
  if (!Array.isArray(value)) return []
  const result: IChatMentionTarget[] = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const raw = item as Record<string, unknown>
    const name = typeof raw.name === 'string' ? raw.name : ''
    if (!name) continue
    result.push({
      name,
      userId: typeof raw.userId === 'string' ? raw.userId : undefined,
      atAll: raw.atAll === true ? true : undefined,
    })
  }
  return result
}

function readRaw(userId: string, conversationId: string): IChatDraftPayload {
  if (!userId || !conversationId) {
    return { text: '', replyTarget: null, mentions: [] }
  }
  const key = draftKey(userId, conversationId)

  // writePayload 使用 setJson 存对象，必须用 getJson 读（getString 会变成 "[object Object]"）
  const stored = StorageUtil.getJson<IChatDraftPayload>(key)
  if (!stored) {
    return { text: '', replyTarget: null, mentions: [] }
  }
  return {
    text: normalizeDraftText(stored.text),
    replyTarget: stored.replyTarget || null,
    mentions: normalizeMentions(stored.mentions),
  }
}

function writePayload(userId: string, conversationId: string, payload: IChatDraftPayload) {
  if (!userId || !conversationId) return
  const key = draftKey(userId, conversationId)
  const hasText = !!payload.text.trim()
  const hasReply = !!payload.replyTarget?.messageId
  if (!hasText && !hasReply) {
    StorageUtil.remove(key)
    return
  }
  const mentions = normalizeMentions(payload.mentions)
  StorageUtil.setJson(key, {
    text: payload.text,
    replyTarget: hasReply ? payload.replyTarget : null,
    mentions,
  })
}

export function getChatDraftPayload(userId: string, conversationId: string): IChatDraftPayload {
  return readRaw(userId, conversationId)
}

export function getChatDraft(userId: string, conversationId: string): string {
  return readRaw(userId, conversationId).text
}

export function setChatDraftPayload(userId: string, conversationId: string, payload: IChatDraftPayload) {
  writePayload(userId, conversationId, payload)
}

export function setChatDraft(userId: string, conversationId: string, text: string) {
  const prev = readRaw(userId, conversationId)
  writePayload(userId, conversationId, { ...prev, text })
}

export function clearChatDraft(userId: string, conversationId: string) {
  if (!userId || !conversationId) return
  StorageUtil.remove(draftKey(userId, conversationId))
}

/** 扫描当前用户所有会话草稿（用于会话列表预览） */
export function listChatDraftPreviews(userId: string): Record<string, string> {
  const map: Record<string, string> = {}
  if (!userId) return map
  try {
    const info = uni.getStorageInfoSync()
    const prefix = `chat_draft_${userId}_`
    for (const key of info.keys) {
      if (!key.startsWith(prefix)) continue
      const convId = key.slice(prefix.length)
      const payload = readRaw(userId, convId)
      if (!payload.text.trim() && !payload.replyTarget) continue
      let line = payload.text.trim()
      if (payload.replyTarget) {
        line = line ? `[回复] ${line}` : '[回复]'
      }
      map[convId] = line
    }
  } catch {
    // ignore
  }
  return map
}

export function formatChatListDraftPreview(text: string, maxLen = 28): string {
  const normalized = text.replace(/\s+/g, ' ').trim()
  const body = normalized.length > maxLen ? `${normalized.slice(0, maxLen)}…` : normalized
  return `[草稿] ${body}`
}