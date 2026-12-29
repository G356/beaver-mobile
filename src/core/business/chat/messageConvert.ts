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

import type { IChatMessageItem } from '@/types/api/chat'
import type { IMessage, IMsg } from '@/types/ajax/chat'

export function parseMsgPayload(raw: string, msgType: number): IMsg {
  try {
    const parsed = JSON.parse(raw || '{}')
    if (parsed && typeof parsed === 'object' && 'type' in parsed) {
      return parsed as IMsg
    }
  } catch {
    // fallthrough
  }
  return {
    type: msgType,
    textMsg: { content: raw || '' },
  }
}

export function chatMessageItemToIMessage(item: IChatMessageItem): IMessage {
  return {
    id: item.seq,
    messageId: item.messageId,
    conversationId: item.conversationId,
    msg: parseMsgPayload(item.msg, item.msgType),
    sender: {
      userId: item.sendUserId,
      nickname: item.sender?.nickName || '用户',
      fileName: item.sender?.avatar || '',
    },
    create_at: new Date(item.createdAt * 1000).toISOString(),
    status: 1,
    serverMsgStatus:
      item.messageStatus === 3
        ? 3
        : item.messageStatus === 2
          ? 2
          : undefined,
  }
}