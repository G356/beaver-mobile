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

import { datasyncGetSyncCircleInfoApi } from '@/api/datasync'
import { circleSyncApi } from '@/api/circle'
import { datasyncService } from '@/core/database/services/datasync/datasync'
import { circleService } from '@/core/database/services/circle/circle'
import { StorageUtil } from '@/utils/storage/storageUtil'

/** 圈子资料同步（对标 Flutter `circle_sync.dart`） */
export const circleSync = {
  async checkAndSync(): Promise<void> {
    const userId = StorageUtil.getString('userId')
    if (!userId) {
      return
    }
    const localCursor = datasyncService.get('circles')
    const lastSyncVersion = localCursor?.version ?? 0
    const res = await datasyncGetSyncCircleInfoApi({ since: lastSyncVersion })
    if (res.code !== 0 || !res.result) {
      return
    }
    const localCircles = circleService.list()
    const need = res.result.circleVersions.filter((v) => {
      const local = localCircles.find(c => c.circleId === v.circleId)
      return (local?.version ?? 0) < v.version
    })
    if (need.length) {
      const syncRes = await circleSyncApi({ version: lastSyncVersion })
      if (syncRes.code === 0 && syncRes.result?.list?.length) {
        circleService.save(syncRes.result.list)
      }
    }
    const maxVersion = res.result.circleVersions.reduce(
      (max, v) => Math.max(max, v.version),
      lastSyncVersion,
    )
    datasyncService.upsert('circles', maxVersion, res.result.serverTimestamp)
  },
}