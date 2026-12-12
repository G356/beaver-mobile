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

import { getGroupInfoApi } from '@/api/group'
import { groupService } from '@/core/database/services/group/group'
import type { IGroupInfo } from '@/types/ajax/group'

/** 群 ID / 会话 ID 解析 + 群资料读写（对标 Flutter GroupBusiness 子集） */

export const normalizeGroupId = (id: string): string => {
  const trimmed = id.trim()
  if (trimmed.startsWith('group_')) {
    return trimmed.slice('group_'.length)
  }
  return trimmed
}

export const parseGroupIdFromConversation = (conversationId: string): string | null => {
  const parts = conversationId.split('_')
  if (parts.length < 2 || parts[0] !== 'group') {
    return null
  }
  return parts.slice(1).join('_')
}

export const buildGroupConversationId = (groupId: string): string =>
  `group_${normalizeGroupId(groupId)}`

export const resolveGroupId = (idOrConversationId: string): string => {
  const normalized = normalizeGroupId(idOrConversationId)
  const groups = groupService.list()
  const hit = groups.find(
    g =>
      String(g.groupId) === normalized
      || String(g.conversationId) === idOrConversationId
      || String(g.conversationId) === normalized,
  )
  if (hit?.groupId) {
    return String(hit.groupId)
  }
  const parsed = parseGroupIdFromConversation(idOrConversationId)
  return parsed || normalized
}

export const resolveConversationId = (idOrConversationId: string): string => {
  const groupId = resolveGroupId(idOrConversationId)
  const groups = groupService.list()
  const hit = groups.find(g => String(g.groupId) === groupId)
  if (hit?.conversationId) {
    return String(hit.conversationId)
  }
  if (idOrConversationId.startsWith('group_')) {
    return idOrConversationId
  }
  return buildGroupConversationId(groupId)
}

const mapRowToGroupInfo = (g: Record<string, unknown>): IGroupInfo => ({
  title: String(g.title || ''),
  fileName: String(g.fileName || ''),
  conversationId: String(g.conversationId || buildGroupConversationId(String(g.groupId || ''))),
  memberCount: Number(g.memberCount || 0),
})

export const groupBusiness = {
  getGroupListForUi(): IGroupInfo[] {
    return groupService.list().map(mapRowToGroupInfo)
  },

  async fetchGroupsByIds(ids: string[]): Promise<IGroupInfo[]> {
    const unique = [...new Set(ids.map(id => resolveGroupId(id)).filter(Boolean))]
    const results: IGroupInfo[] = []
    for (const apiGroupId of unique) {
      const info = await this.fetchGroupById(apiGroupId)
      if (info) {
        results.push(info)
      }
    }
    return results
  },

  async fetchGroupById(idOrConversationId: string): Promise<IGroupInfo | null> {
    const apiGroupId = resolveGroupId(idOrConversationId)
    const res = await getGroupInfoApi({ groupId: apiGroupId })
    if (res.code !== 0 || !res.result) {
      return null
    }
    const conversationId =
      res.result.conversationId || resolveConversationId(apiGroupId)
    const info: IGroupInfo = {
      title: res.result.title,
      fileName: res.result.fileName,
      memberCount: res.result.memberCount,
      conversationId,
    }
    groupService.save([{
      groupId: apiGroupId,
      conversationId,
      title: info.title,
      fileName: info.fileName,
      memberCount: info.memberCount,
    }])
    return info
  },

  removeLocal(idOrConversationId: string): void {
    const apiGroupId = resolveGroupId(idOrConversationId)
    groupService.removeById(apiGroupId)
  },
}