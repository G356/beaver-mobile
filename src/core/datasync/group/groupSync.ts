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
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

import { datasyncGetSyncGroupInfoApi } from '@/api/datasync'
import { groupSyncApi } from '@/api/group'
import { datasyncService } from '@/core/database/services/datasync/datasync'
import { groupService } from '@/core/database/services/group/group'
import { StorageUtil } from '@/utils/storage/storageUtil'

export const groupSync = {
  async checkAndSync(): Promise<void> {
    const userId = StorageUtil.getString('userId')
    if (!userId) {
      return
    }
    const localCursor = datasyncService.get('groups')
    const lastSyncVersion = localCursor?.version ?? 0
    const res = await datasyncGetSyncGroupInfoApi({ since: lastSyncVersion })
    if (res.code !== 0 || !res.result) {
      return
    }
    const need = res.result.groupVersions.filter((v) => {
      const local = groupService.list().find(g => String(g.groupId) === v.groupId)
      const localVersion = (local?.version as number) ?? 0
      return localVersion < v.version
    })
    if (need.length) {
      const syncRes = await groupSyncApi({
        groups: need.map((g) => {
          const local = groupService.list().find(row => String(row.groupId) === g.groupId)
          return { groupId: g.groupId, version: (local?.version as number) ?? 0 }
        }),
      })
      if (syncRes.code === 0 && syncRes.result?.groups?.length) {
        groupService.save(syncRes.result.groups as Record<string, unknown>[])
      }
    }
    datasyncService.upsert('groups', -1, res.result.serverTimestamp)
  },
}