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

import { groupMemberSyncApi } from '@/api/group'
import { groupMemberService } from '@/core/database/services/group/groupMember'
import { chatSyncStatusService } from '@/core/database/services/chat/syncStatus'
import { userService } from '@/core/database/services/user/user'
import type { IGroupMember } from '@/types/ajax/group'

export const groupMemberBusiness = {
  async syncGroupMembersByVersion(groupId: string, localVersion: number): Promise<void> {
    const res = await groupMemberSyncApi({
      groups: [{ groupId, version: localVersion }],
    })
    if (res.code !== 0 || !res.result?.groupMembers?.length) {
      return
    }
    groupMemberService.merge(res.result.groupMembers)
    let maxVersion = localVersion
    for (const member of res.result.groupMembers) {
      if (member.groupId === groupId && member.version > maxVersion) {
        maxVersion = member.version
      }
    }
    if (maxVersion > localVersion) {
      chatSyncStatusService.upsert('members', groupId, { version: maxVersion })
    }
  },

  getMembersForUi(groupId: string): IGroupMember[] {
    const records = groupMemberService.listByGroupId(groupId)
    return records.map((m) => {
      const user = userService.get(m.userId)
      return {
        userId: m.userId,
        nickname: m.nickName || user?.nickName || '',
        fileName: m.avatar || user?.avatar || '',
        role: m.role,
        status: m.status,
        userType: user?.userType,
        joinTime: String(m.joinTime ?? ''),
      }
    })
  },

}