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

import type { INotificationListItem } from '@/types/api/notification'
import { userService } from '@/core/database/services/user/user'

export type NotificationActionKind = 'friendVerify' | 'groupJoin'

export interface INotificationEntry {
  eventId: string
  eventType: string
  category: string
  title: string
  desc: string
  name: string
  avatar: string
  groupId: string
  createdAt: number
  isRead: boolean
  action?: NotificationActionKind
  actionRef: string
}

const parsePayload = (raw: string): Record<string, unknown> => {
  if (!raw) return {}
  try {
    const decoded = JSON.parse(raw) as unknown
    return decoded && typeof decoded === 'object' ? (decoded as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

const present = (
  eventType: string,
  targetId: string | undefined,
  payload: Record<string, unknown>,
): { title: string; action?: NotificationActionKind; actionRef: string } => {
  switch (eventType) {
    case 'friend_request': {
      const verifyId = (targetId && targetId.length > 0)
        ? targetId
        : String(payload.verifyId || '')
      return { title: '请求加你为好友', action: 'friendVerify', actionRef: verifyId }
    }
    case 'friend_request_accept':
      return { title: '通过了你的好友申请', actionRef: '' }
    case 'friend_request_reject':
      return { title: '拒绝了你的好友申请', actionRef: '' }
    case 'group_join_request':
      return {
        title: '申请加入你管理的群聊',
        action: 'groupJoin',
        actionRef: String(payload.requestId || ''),
      }
    case 'group_left':
      return { title: '退出了群聊', actionRef: '' }
    case 'moment_like':
      return {
        title: '赞了你的动态',
        actionRef: String(payload.momentId || targetId || ''),
      }
    case 'moment_comment':
      return {
        title: '评论了你的动态',
        actionRef: String(payload.momentId || targetId || ''),
      }
    case 'moment_comment_reply':
      return {
        title: '回复了你的评论',
        actionRef: String(payload.momentId || targetId || ''),
      }
    default:
      return { title: '你有一条新通知', actionRef: '' }
  }
}

export const toNotificationEntry = (row: INotificationListItem): INotificationEntry => {
  const payload = parsePayload(row.payload)
  const p = present(row.eventType, row.targetId, payload)
  const fromUserId = row.fromUserId || ''
  const user = fromUserId ? userService.get(fromUserId) : null
  const groupId = row.targetType === 'group'
    ? (row.targetId || '')
    : String(payload.groupId || '')

  return {
    eventId: row.eventId,
    eventType: row.eventType,
    category: row.category,
    title: p.title,
    desc: String(payload.message || ''),
    name: user?.nickName || '',
    avatar: user?.avatar || '',
    groupId,
    createdAt: row.createdAt,
    isRead: row.isRead,
    action: p.action,
    actionRef: p.actionRef,
  }
}

export const formatNotificationTime = (ms: number): string => {
  if (!ms) return ''
  const d = new Date(ms)
  const now = new Date()
  if (d.toDateString() === now.toDateString()) {
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  }
  return `${d.getMonth() + 1}/${d.getDate()}`
}