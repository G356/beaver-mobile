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
import { StorageUtil } from '@/shared/utils/storageUtil'
import { useNotificationStore } from '@/pinia/notification/notification'
import { useTabBarStore } from '@/pinia/tabBar/tabBar'

const setBadge = (index: number, count: number) => {
  if (count <= 0) {
    uni.removeTabBarBadge({ index })
    return
  }
  const text = count > 99 ? '99+' : String(count)
  uni.setTabBarBadge({ index, text })
}

export const refreshTabBarBadges = () => {
  try {
    const chats = DsStore.buildConversationListForUi()
    const chatUnread = chats.reduce((sum, c) => sum + (c.unreadCount || 0), 0)

    const selfId = StorageUtil.getString('userId')
    const verifyUnread = DsStore.getFriendVerifies().filter(
      v => v.revUserId === selfId && v.status === 0,
    ).length

    const notificationStore = useNotificationStore()
    notificationStore.refreshFromLocal()
    const workbenchUnread = notificationStore.momentUnread

    const badges = [chatUnread, verifyUnread, 0, workbenchUnread, 0]
    useTabBarStore().setBadges(badges)

    setBadge(0, chatUnread)
    setBadge(1, verifyUnread)
    setBadge(3, workbenchUnread)
  } catch {
    // ignore when tabBar not ready
  }
}