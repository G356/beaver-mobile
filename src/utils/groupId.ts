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

import { DsStore } from '@/storage/dsStore'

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

/** 页面传入的可能是 groupId 或 group_* 会话 id */
export const resolveGroupId = (idOrConversationId: string): string => {
  const normalized = normalizeGroupId(idOrConversationId)
  const groups = DsStore.getGroups()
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
  const groups = DsStore.getGroups()
  const hit = groups.find(g => String(g.groupId) === groupId)
  if (hit?.conversationId) {
    return String(hit.conversationId)
  }
  if (idOrConversationId.startsWith('group_')) {
    return idOrConversationId
  }
  return buildGroupConversationId(groupId)
}