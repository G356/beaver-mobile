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

import { circleService } from '@/core/database/services/circle/circle'
import type { ICircleSyncItem, ICreateCircleRes } from '@/types/api/circle'

/** 圈子 ID / 会话 ID 解析 + 圈子资料读写（对标 Flutter CircleBusiness 子集） */

export const normalizeCircleId = (id: string): string => {
  const trimmed = id.trim()
  if (trimmed.startsWith('circle_')) {
    return trimmed.slice('circle_'.length)
  }
  return trimmed
}

export const parseCircleIdFromConversation = (conversationId: string): string | null => {
  const parts = conversationId.split('_')
  if (parts.length < 2 || parts[0] !== 'circle') {
    return null
  }
  return parts.slice(1).join('_')
}

export const buildCircleConversationId = (circleId: string): string =>
  `circle_${normalizeCircleId(circleId)}`

export const circleBusiness = {
  getCircleListForUi(): ICircleSyncItem[] {
    return circleService.list()
  },

  /** 创建成功后写入本地（随后由 circleSync 按版本校准） */
  upsertAfterCreate(result: ICreateCircleRes): void {
    if (!result.circleId) {
      return
    }
    circleService.save([{
      circleId: result.circleId,
      name: result.name || '',
      avatar: result.avatar || '',
      memberCount: 1,
      role: 1,
      version: 0,
    }])
  },

  removeLocal(idOrConversationId: string): void {
    circleService.removeById(normalizeCircleId(idOrConversationId))
  },
}
