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

import {
  datasyncGetSyncNotificationEventsApi,
  datasyncGetSyncNotificationInboxesApi,
  datasyncGetSyncNotificationReadCursorsApi,
} from '@/api/datasync'
import {
  getNotificationEventsByIdsApi,
  getNotificationInboxByIdsApi,
  getNotificationReadCursorsApi,
} from '@/api/notification'
import type { INotificationReadCursorItem } from '@/types/api/notification'
import { datasyncService } from '@/core/database/services/datasync/datasync'
import { notificationEventService } from '@/core/database/services/notification/event'
import { notificationInboxService } from '@/core/database/services/notification/inbox'
import { notificationReadCursorService } from '@/core/database/services/notification/readCursor'
import { StorageUtil } from '@/utils/storage/storageUtil'
import { useNotificationStore } from '@/pinia/notification/notification'
import { refreshTabBarBadges } from '@/app/tabBar/tabBarBadge'

const BATCH = 50

function maxVersion(since: number, max: number, versions: number[]): number {
  let result = since
  if (max > result) result = max
  for (const v of versions) {
    if (v > result) result = v
  }
  return result
}

async function syncEvents(): Promise<void> {
  const localCursor = datasyncService.get('notification_events')
  const sinceVersion = localCursor?.version && localCursor.version > 0 ? localCursor.version : 0

  const res = await datasyncGetSyncNotificationEventsApi({ sinceVersion })
  if (res.code !== 0 || !res.result) {
    return
  }

  const localMap = new Map(notificationEventService.list().map(e => [e.eventId, e.version]))
  const needIds = res.result.eventVersions
    .filter(v => (localMap.get(v.eventId) ?? 0) < v.version)
    .map(v => v.eventId)

  if (needIds.length) {
    for (let i = 0; i < needIds.length; i += BATCH) {
      const batch = needIds.slice(i, i + BATCH)
      const detail = await getNotificationEventsByIdsApi({ eventIds: batch })
      if (detail.code === 0 && detail.result?.events?.length) {
        notificationEventService.save(detail.result.events)
      }
    }
  }

  const nextVersion = maxVersion(
    sinceVersion,
    res.result.maxVersion ?? 0,
    res.result.eventVersions.map(v => v.version),
  )
  datasyncService.upsert('notification_events', nextVersion, res.result.serverTimestamp)
}

async function syncInboxes(): Promise<void> {
  const localCursor = datasyncService.get('notification_inboxes')
  const sinceVersion = localCursor?.version && localCursor.version > 0 ? localCursor.version : 0

  const res = await datasyncGetSyncNotificationInboxesApi({ sinceVersion })
  if (res.code !== 0 || !res.result) {
    return
  }

  const localMap = new Map(notificationInboxService.list().map(i => [i.eventId, i.version]))
  const needIds = res.result.inboxVersions
    .filter(v => (localMap.get(v.eventId) ?? 0) < v.version)
    .map(v => v.eventId)

  if (needIds.length) {
    for (let i = 0; i < needIds.length; i += BATCH) {
      const batch = needIds.slice(i, i + BATCH)
      const detail = await getNotificationInboxByIdsApi({ eventIds: batch })
      if (detail.code === 0 && detail.result?.inbox?.length) {
        notificationInboxService.save(detail.result.inbox)
      }
    }
  }

  const nextVersion = maxVersion(
    sinceVersion,
    res.result.maxVersion ?? 0,
    res.result.inboxVersions.map(v => v.version),
  )
  datasyncService.upsert('notification_inboxes', nextVersion, res.result.serverTimestamp)
}

function applyReadCursorsToInbox(cursors: INotificationReadCursorItem[]): void {
  for (const cursor of cursors) {
    if (!cursor.category) continue
    const rows = notificationInboxService.list()
    for (const row of rows) {
      if (
        row.category === cursor.category &&
        !row.isRead &&
        cursor.lastReadAt > 0 &&
        row.createdAt <= cursor.lastReadAt
      ) {
        notificationInboxService.patch(row.eventId, {
          isRead: true,
          readAt: cursor.lastReadAt,
        })
      }
    }
  }
}

async function syncReadCursors(): Promise<void> {
  const localCursor = datasyncService.get('notification_reads')
  const sinceVersion = localCursor?.version && localCursor.version > 0 ? localCursor.version : 0

  const res = await datasyncGetSyncNotificationReadCursorsApi({ sinceVersion })
  if (res.code !== 0 || !res.result) {
    return
  }

  const categories = res.result.cursorVersions
    .map(v => v.category)
    .filter(cat => cat.length > 0)

  if (categories.length) {
    const detail = await getNotificationReadCursorsApi({ categories })
    if (detail.code === 0 && detail.result?.cursors?.length) {
      notificationReadCursorService.upsert(detail.result.cursors)
      applyReadCursorsToInbox(detail.result.cursors)
    }
  }

  const nextVersion = maxVersion(
    sinceVersion,
    res.result.maxVersion ?? 0,
    res.result.cursorVersions.map(v => v.version),
  )
  datasyncService.upsert('notification_reads', nextVersion, res.result.serverTimestamp)
}

export const notificationSync = {
  async checkAndSync(): Promise<void> {
    if (!StorageUtil.getString('userId')) {
      return
    }
    await syncEvents()
    await syncInboxes()
    await syncReadCursors()
    try {
      useNotificationStore().refreshFromLocal()
      refreshTabBarBadges()
    } catch {
      // pinia 未就绪时忽略
    }
  },
}