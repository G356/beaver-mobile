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

import { datasyncGetSyncFriendsApi } from '@/api/datasync'
import { getFriendsListByIdsApi } from '@/api/friend'
import { friendBusiness } from '@/core/business/friend/friend'
import { datasyncService } from '@/core/database/services/datasync/datasync'
import { friendService } from '@/core/database/services/friend/friend'
import { StorageUtil } from '@/utils/storage/storageUtil'

export const friendSync = {
  async checkAndSync(): Promise<void> {
    const userId = StorageUtil.getString('userId')
    if (!userId) {
      return
    }
    const localCursor = datasyncService.get('friends')
    const lastSyncVersion = localCursor?.version ?? 0
    const res = await datasyncGetSyncFriendsApi({ since: lastSyncVersion })
    if (res.code !== 0 || !res.result) {
      return
    }
    const needIds: string[] = []
    let maxVersion = localCursor?.version ?? 0
    for (const item of res.result.friendVersions) {
      const local = friendService.listRecords().find(r => r.friendId === item.friendId)
      if (!local || local.version < item.version) {
        needIds.push(item.friendId)
      }
      if (item.version > maxVersion) {
        maxVersion = item.version
      }
    }
    if (needIds.length) {
      const batchSize = 50
      for (let i = 0; i < needIds.length; i += batchSize) {
        const batch = needIds.slice(i, i + batchSize)
        const detail = await getFriendsListByIdsApi({ friendIds: batch })
        if (detail.code === 0 && detail.result?.friends?.length) {
          friendService.saveRecords(detail.result.friends)
        }
      }
      friendBusiness.refreshFriendsCache()
    }
    datasyncService.upsert('friends', needIds.length ? maxVersion : null, res.result.serverTimestamp)
  },
}