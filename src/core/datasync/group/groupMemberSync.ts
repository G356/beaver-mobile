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

import { datasyncGetSyncGroupMembersApi } from '@/api/datasync'
import { groupMemberSyncApi } from '@/api/group'
import { datasyncService } from '@/core/database/services/datasync/datasync'
import { groupMemberService } from '@/core/database/services/group/groupMember'
import { chatSyncStatusService } from '@/core/database/services/chat/syncStatus'
import { StorageUtil } from '@/utils/storage/storageUtil'
import type { IGroupMembersVersionItem } from '@/types/api/datasync'
import type { IGroupVersionSyncItem } from '@/types/api/group'

export const groupMemberSync = {
  async checkAndSync(): Promise<void> {
    const userId = StorageUtil.getString('userId')
    if (!userId) {
      return
    }
    const localCursor = datasyncService.get('group_members')
    const lastSyncVersion = localCursor?.version ?? 0
    const res = await datasyncGetSyncGroupMembersApi({ since: lastSyncVersion })
    if (res.code !== 0 || !res.result) {
      return
    }
    const need = filterNeedUpdate(res.result.groupVersions)
    if (need.length) {
      await syncMemberData(need)
    }
    datasyncService.upsert('group_members', -1, res.result.serverTimestamp)
  },
}

function filterNeedUpdate(
  groupVersions: IGroupMembersVersionItem[],
): IGroupVersionSyncItem[] {
  if (!groupVersions.length) {
    return []
  }
  const ids = groupVersions.map(v => v.groupId)
  const localList = chatSyncStatusService.list('members', ids)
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

async function syncMemberData(groups: IGroupVersionSyncItem[]): Promise<void> {
  const res = await groupMemberSyncApi({ groups })
  if (res.code !== 0 || !res.result?.groupMembers?.length) {
    return
  }
  groupMemberService.merge(res.result.groupMembers)
  const maxByGroup = new Map<string, number>()
  for (const member of res.result.groupMembers) {
    const prev = maxByGroup.get(member.groupId) ?? 0
    if (member.version > prev) {
      maxByGroup.set(member.groupId, member.version)
    }
  }
  for (const [groupId, version] of maxByGroup) {
    chatSyncStatusService.upsert('members', groupId, { version })
  }
}