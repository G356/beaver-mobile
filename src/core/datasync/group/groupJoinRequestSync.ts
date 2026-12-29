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

import { datasyncGetSyncGroupRequestsApi } from '@/api/datasync'
import { groupJoinRequestSyncApi } from '@/api/group'
import { datasyncService } from '@/core/database/services/datasync/datasync'
import { groupJoinRequestService } from '@/core/database/services/group/groupJoinRequest'
import { chatSyncStatusService } from '@/core/database/services/chat/syncStatus'
import { StorageUtil } from '@/utils/storage/storageUtil'
import type { IGroupRequestsVersionItem } from '@/types/api/datasync'
import type { IGroupVersionSyncItem } from '@/types/api/group'

export const groupJoinRequestSync = {
  async checkAndSync(): Promise<void> {
    const userId = StorageUtil.getString('userId')
    if (!userId) {
      return
    }
    const localCursor = datasyncService.get('group_join_requests')
    const lastSyncVersion = localCursor?.version ?? 0
    const res = await datasyncGetSyncGroupRequestsApi({ since: lastSyncVersion })
    if (res.code !== 0 || !res.result) {
      return
    }
    const need = filterNeedUpdate(res.result.groupVersions)
    if (need.length) {
      await syncRequestData(need)
    }
    datasyncService.upsert('group_join_requests', -1, res.result.serverTimestamp)
  },
}

function filterNeedUpdate(
  groupVersions: IGroupRequestsVersionItem[],
): IGroupVersionSyncItem[] {
  if (!groupVersions.length) {
    return []
  }
  const ids = groupVersions.map(v => v.groupId)
  const localList = chatSyncStatusService.list('requests', ids)
  const localMap = new Map(localList.map(s => [s.conversationId, s.version ?? 0]))
  const out: IGroupVersionSyncItem[] = []
  for (const item of groupVersions) {
    const localVersion = localMap.get(item.groupId) ?? 0
    if (localVersion < item.version) {
      out.push({ groupId: item.groupId, version: localVersion })
    }
  }
  return out
}

async function syncRequestData(groups: IGroupVersionSyncItem[]): Promise<void> {
  const res = await groupJoinRequestSyncApi({ groups })
  if (res.code !== 0 || !res.result?.groupJoinRequests?.length) {
    return
  }
  groupJoinRequestService.merge(res.result.groupJoinRequests)
  for (const req of res.result.groupJoinRequests) {
    chatSyncStatusService.upsert('requests', req.groupId, { version: req.version })
  }
}