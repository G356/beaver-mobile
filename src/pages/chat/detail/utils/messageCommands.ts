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

import { recallMessageApi, deleteMessagesApi } from '@/api/chat'
import { addEmojiApi } from '@/api/emoji'
import { previewOnlineFileApi } from '@/api/file'
import { messageBusiness } from '@/core/business/chat/message'
import { useMessageStore } from '@/pinia/message/message'
import { MessageType } from '@/types/store/message'
import type { IMsg } from '@/types/ajax/chat'

const RECALL_WINDOW_SEC = 3 * 60

export function extractCopyText(message: IMsg): string {
  const type = Number(message.type)
  if (type === MessageType.REPLY) {
    const nested = message.replyMsg?.replyMsg as IMsg | undefined
    if (nested) return extractCopyText(nested)
    return message.replyMsg?.replyToContent || ''
  }
  return message.textMsg?.content || ''
}

export async function recallChatMessage(
  conversationId: string,
  messageId: string,
  createdAt?: string,
): Promise<string | null> {
  if (createdAt) {
    const elapsed = (Date.now() - new Date(createdAt).getTime()) / 1000
    if (elapsed > RECALL_WINDOW_SEC) {
      return '超过3分钟，无法撤回'
    }
  }
  const res = await recallMessageApi({ messageId })
  if (res.code !== 0) {
    return res.msg || '撤回失败'
  }
  messageBusiness.applyWithdraw(conversationId, messageId)
  const store = useMessageStore()
  store.loadFromLocal(conversationId)
  return null
}

export async function deleteChatMessages(
  conversationId: string,
  messageIds: string[],
): Promise<string | null> {
  if (!messageIds.length) return null
  const res = await deleteMessagesApi({ messageIds })
  if (res.code !== 0) {
    return res.msg || '删除失败'
  }
  messageBusiness.removeMessagesLocal(conversationId, messageIds)
  useMessageStore().loadFromLocal(conversationId)
  return null
}

export async function saveImageToFavoriteEmoji(fileName: string): Promise<string | null> {
  if (!fileName) return '无效图片'
  const res = await addEmojiApi({
    fileName,
    title: '收藏',
  })
  if (res.code !== 0) {
    return res.msg || '添加失败'
  }
  return null
}

export function previewMessageMedia(message: IMsg) {
  const type = Number(message.type)
  let key = ''
  if (type === MessageType.IMAGE && message.imageMsg?.fileUrl) {
    key = message.imageMsg.fileUrl
  } else if (type === MessageType.EMOJI && message.emojiMsg?.fileUrl) {
    key = message.emojiMsg.fileUrl
  }
  if (!key) return
  uni.previewImage({
    current: 0,
    urls: [previewOnlineFileApi(key)],
  })
}