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

import { useFriendStore } from '@/pinia/friend/friend'

interface INotificationMsgBody {
  type?: number
  actors?: string[]
}

/** 会话内通知条文案（对标 Flutter notification.dart） */
export function formatChatNotificationText(
  message: Record<string, unknown>,
  fallbackPreview?: string,
): string {
  const notificationMsg = message.notificationMsg as INotificationMsgBody | undefined
  if (!notificationMsg) {
    const text = (message.textMsg as { content?: string } | undefined)?.content
    if (text) return text
    return fallbackPreview || '[通知消息]'
  }

  const actors = notificationMsg.actors || []
  if (!actors.length) return '[通知消息]'

  let friendStore: ReturnType<typeof useFriendStore> | null = null
  try {
    friendStore = useFriendStore()
  } catch {
    friendStore = null
  }

  const names = actors
    .map((userId) => {
      const f = friendStore?.getFriendByUserId(userId)
      if (f?.nickname) return f.nickname
      return userId
    })
    .join('、')

  switch (notificationMsg.type) {
    case 1:
      return `${names} 成为了好友`
    case 2:
      return `${names} 创建了群聊`
    case 3:
      return `${names} 加入了群聊`
    case 4:
      return `${names} 退出了群聊`
    case 5:
      return `${names} 被移出群聊`
    case 6:
      return `群主已转让给 ${names}`
    default:
      return fallbackPreview || '[通知消息]'
  }
}