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

import { datasyncGetSyncFriendVerifiesApi } from '@/api/datasync'
import { getFriendVerifiesListByIdsApi } from '@/api/friend'
import { datasyncService } from '@/core/database/services/datasync/datasync'
import { friendVerifyService } from '@/core/database/services/friend/friendVerify'
import { StorageUtil } from '@/utils/storage/storageUtil'

export const friendVerifySync = {
  async checkAndSync(): Promise<void> {
    const userId = StorageUtil.getString('userId')
    if (!userId) {
      return
    }
    const localCursor = datasyncService.get('friend_verify')
    const since = localCursor?.updatedAt ?? 0
    const res = await datasyncGetSyncFriendVerifiesApi({ since })
    if (res.code !== 0 || !res.result) {
      return
    }
    const needIds = res.result.friendVerifyVersions.map(v => v.verifyId)
    if (needIds.length) {
      const batchSize = 50
      for (let i = 0; i < needIds.length; i += batchSize) {
        const batch = needIds.slice(i, i + batchSize)
        const detail = await getFriendVerifiesListByIdsApi({ verifyIds: batch })
        if (detail.code === 0 && detail.result?.friendVerifies?.length) {
          friendVerifyService.save(detail.result.friendVerifies)
        }
      }
    }
    datasyncService.upsert('friend_verify', -1, res.result.serverTimestamp)
  },
}