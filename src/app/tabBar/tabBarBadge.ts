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

import { chatConversationService } from '@/core/database/services/chat/conversation'
import { useNotificationStore } from '@/pinia/notification/notification'
import { useTabBarStore } from '@/pinia/tabBar/tabBar'

/** 自定义 TabBar（pages.json custom:true）角标只走 Pinia，勿调 uni.set/removeTabBarBadge（非 Tab 页会报 fail） */
export const refreshTabBarBadges = () => {
  try {
    const chats = chatConversationService.buildListForUi()
    const chatUnread = chats.reduce((sum, c) => sum + (c.unreadCount || 0), 0)

    const notificationStore = useNotificationStore()
    notificationStore.refreshFromLocal()
    const contactUnread = notificationStore.contactInboxUnread
    const workbenchUnread = notificationStore.momentUnread

    const badges = [chatUnread, contactUnread, 0, workbenchUnread, 0]
    useTabBarStore().setBadges(badges)
  } catch {
    // ignore when store/db not ready
  }
}