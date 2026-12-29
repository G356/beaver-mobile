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

import { handleGroupJoinRequestApi } from '@/api/group'
import { chatSyncStatusService } from '@/core/database/services/chat/syncStatus'
import { groupJoinRequestService } from '@/core/database/services/group/groupJoinRequest'
import { resolveGroupId } from '@/core/business/group/group'
import type { IGroupJoinRequestSyncItem } from '@/types/api/group'

export const groupJoinRequestBusiness = {
  listPendingByGroupId(groupId: string): IGroupJoinRequestSyncItem[] {
    const gid = resolveGroupId(groupId)
    return groupJoinRequestService.listPendingByGroupId(gid)
  },

  async updateRequestStatus(
    requestId: number,
    status: 1 | 2,
    groupIdHint?: string,
  ) {
    const res = await handleGroupJoinRequestApi({ requestId, status })
    if (res.code === 0 && groupIdHint && res.result?.version) {
      const gid = resolveGroupId(groupIdHint)
      chatSyncStatusService.upsert('requests', gid, { version: res.result.version })
    }
    return res
  },
}