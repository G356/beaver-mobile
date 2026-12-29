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

import type { IChatMessageStreamBody } from '@/types/ws/stream'
import { useAiStore } from '@/pinia/ai/ai'
import { useMessageStore } from '@/pinia/message/message'

function parseStreamBody(raw: unknown): IChatMessageStreamBody | null {
  let body = raw
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      return null
    }
  }
  if (!body || typeof body !== 'object') return null
  const record = body as Partial<IChatMessageStreamBody>
  if (!record.streamId) return null
  return {
    streamId: record.streamId,
    senderId: record.senderId || '',
    conversationId: record.conversationId || '',
    delta: typeof record.delta === 'string' ? record.delta : '',
    seq: Number(record.seq) || 0,
    done: Boolean(record.done),
    event: typeof record.event === 'string' ? record.event : '',
    dataJson: typeof record.dataJson === 'string' ? record.dataJson : '',
  }
}

export class ChatStreamReceiver {
  handle(data: { conversationId?: string; body: unknown }) {
    const body = parseStreamBody(data?.body)
    if (!body) return

    const conversationId = data.conversationId || body.conversationId || ''
    if (!conversationId) return

    const aiStore = useAiStore()
    if (aiStore.handlesStreamConversation(conversationId)) {
      aiStore.onStream(conversationId, body)
      return
    }

    useMessageStore().applyStream({
      conversationId,
      streamId: body.streamId,
      senderId: body.senderId || '',
      delta: body.delta,
      seq: body.seq,
      done: body.done || body.event === 'done',
      event: body.event,
    })
  }
}