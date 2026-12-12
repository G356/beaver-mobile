/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-uniapp
 * https://github.com/beaver-im/beaver-uniapp
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the MIT License.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

import { datasyncGetSyncAllUsersApi } from '@/api/datasync'
import { userSyncApi } from '@/api/user'
import { datasyncService } from '@/core/database/services/datasync/datasync'
import { userService } from '@/core/database/services/user/user'
import { StorageUtil } from '@/utils/storage/storageUtil'
import type { IUserVersionItem } from '@/types/api/datasync'

export const userSync = {
  async checkAndSync(): Promise<void> {
    const userId = StorageUtil.getString('userId')
    if (!userId) {
      return
    }
    const localCursor = datasyncService.get('users')
    const lastSyncTime = localCursor?.updatedAt ?? 0
    const res = await datasyncGetSyncAllUsersApi({ type: 'all', since: lastSyncTime })
    if (res.code !== 0 || !res.result) {
      return
    }
    const changed = res.result.userVersions
    const need: IUserVersionItem[] = []
    for (const item of changed) {
      const local = userService.get(item.userId)
      if (!local || local.version < item.version) {
        need.push(item)
      }
    }
    if (need.length) {
      const syncRes = await userSyncApi({ userVersions: need })
      if (syncRes.code === 0 && syncRes.result?.users?.length) {
        userService.save(syncRes.result.users)
      }
    }
    let maxVersion = localCursor?.version ?? 0
    for (const item of changed) {
      if (item.version > maxVersion) {
        maxVersion = item.version
      }
    }
    datasyncService.upsert('users', need.length ? maxVersion : null, res.result.serverTimestamp)
  },
}