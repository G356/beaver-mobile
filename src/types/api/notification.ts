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

export interface INotificationEventItem {
  eventId: string
  eventType: string
  category: string
  version: number
  fromUserId?: string
  targetId?: string
  targetType: string
  payload: string
  priority: number
  status: number
  dedupHash?: string
  createdAt: number
  updatedAt: number
}

export interface IGetNotificationEventsByIdsReq {
  eventIds: string[]
}

export interface IGetNotificationEventsByIdsRes {
  events: INotificationEventItem[]
}

export interface INotificationInboxItem {
  eventId: string
  eventType: string
  category: string
  version: number
  isRead: boolean
  readAt: number
  status: number
  isDeleted: boolean
  silent: boolean
  createdAt: number
  updatedAt: number
}

export interface IGetNotificationInboxByIdsReq {
  eventIds: string[]
}

export interface IGetNotificationInboxByIdsRes {
  inbox: INotificationInboxItem[]
}

export interface INotificationListItem {
  id: number
  eventId: string
  eventType: string
  category: string
  version: number
  isRead: boolean
  readAt: number
  status: number
  isDeleted: boolean
  silent: boolean
  payload: string
  fromUserId?: string
  targetId?: string
  targetType: string
  createdAt: number
  updatedAt: number
}

export interface IGetInboxListReq {
  categories?: string[]
  limit?: number
  /** 游标：只返回 id 小于该值的记录，首页不传 */
  beforeId?: number
}

export interface IGetInboxListRes {
  items: INotificationListItem[]
  hasMore: boolean
  nextCursor: number
}

export interface IMarkReadByCategoryReq {
  category: string
}

export interface IMarkReadByEventReq {
  eventId: string
}

export interface INotificationReadCursorItem {
  category: string
  version: number
  lastReadAt: number
}

export interface IGetNotificationReadCursorsReq {
  categories?: string[]
}

export interface IGetNotificationReadCursorsRes {
  cursors: INotificationReadCursorItem[]
}