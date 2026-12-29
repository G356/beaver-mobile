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

import { MessageType } from '@/types/store/message'
import { MenuActions } from './menuActions'
import type { MessageMenuAction, MessageMenuContext } from './types'

/** 对标 Flutter MessageHandlerFactory.getMenuItems */
export function getMessageMenuItems(ctx: MessageMenuContext): MessageMenuAction[] {
  const { msgType, isMine } = ctx
  const withRecall = (items: MessageMenuAction[]) => {
    if (!isMine) return items
    const copy = [...items]
    const deleteIdx = copy.findIndex(i => i.id === 'delete')
    if (deleteIdx >= 0) {
      copy.splice(deleteIdx, 0, MenuActions.recall)
    } else {
      copy.push(MenuActions.recall)
    }
    return copy
  }

  switch (msgType) {
    case MessageType.TEXT:
      return withRecall([
        MenuActions.copy,
        MenuActions.reply,
        MenuActions.forward,
        MenuActions.multiSelect,
        MenuActions.delete,
      ])
    case MessageType.REPLY:
      return withRecall([
        MenuActions.copy,
        MenuActions.reply,
        MenuActions.forward,
        MenuActions.multiSelect,
        MenuActions.delete,
      ])
    case MessageType.IMAGE:
      return [
        MenuActions.reply,
        MenuActions.forward,
        MenuActions.preview,
        MenuActions.saveToEmoji,
        MenuActions.multiSelect,
        MenuActions.delete,
        ...(isMine ? [MenuActions.recall] : []),
      ]
    case MessageType.VIDEO:
    case MessageType.FILE:
    case MessageType.VOICE:
    case MessageType.AUDIO_FILE:
      return [
        MenuActions.reply,
        MenuActions.forward,
        MenuActions.multiSelect,
        MenuActions.delete,
        ...(isMine ? [MenuActions.recall] : []),
      ]
    case MessageType.EMOJI:
      return [MenuActions.favorite]
    case MessageType.FORWARD:
      return [
        MenuActions.forward,
        MenuActions.multiSelect,
        MenuActions.delete,
        ...(isMine ? [MenuActions.recall] : []),
      ]
    default:
      return withRecall([
        MenuActions.copy,
        MenuActions.reply,
        MenuActions.forward,
        MenuActions.multiSelect,
        MenuActions.delete,
      ])
  }
}