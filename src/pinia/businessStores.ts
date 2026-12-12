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

import { refreshTabBarBadges } from '@/app/tabBar/tabBarBadge'
import { useAiStore } from '@/pinia/ai/ai'
import { useCallStore } from '@/pinia/call/call'
import { useConversationStore } from '@/pinia/conversation/conversation'
import { useForwardStore } from '@/pinia/forward/forward'
import { useFriendStore } from '@/pinia/friend/friend'
import { useGroupStore } from '@/pinia/group/group'
import { useGroupMemberStore } from '@/pinia/group/groupMember'
import { useGroupJoinRequestStore } from '@/pinia/group/groupJoinRequest'
import { useMessageStore } from '@/pinia/message/message'
import { useMessageMediaStore } from '@/pinia/messageMedia/messageMedia'
import { useMomentStore } from '@/pinia/moment/moment'
import { useNotificationStore } from '@/pinia/notification/notification'
import { usePageChatStore } from '@/pinia/page/pageChat/pageChat'
import { useUserStore } from '@/pinia/user/user'

export type LoadBusinessStoresOptions = {
  /** 从 user 表加载当前用户资料（启动首屏需要） */
  includeUser?: boolean
  /** 群头像预加载（刷新数据时用） */
  preloadGroupAvatars?: boolean
}

/** 从本地库刷新全局业务 Store（对标 Flutter 各 Store.init / loadFromLocal） */
export async function loadBusinessStoresFromLocal(
  options: LoadBusinessStoresOptions = {},
): Promise<void> {
  const { includeUser = false, preloadGroupAvatars = false } = options
  if (includeUser) {
    useUserStore().initFromLocal()
  }
  useFriendStore().loadFromLocal()
  useConversationStore().loadFromLocal()
  const groupStore = useGroupStore()
  groupStore.loadFromLocal()
  if (preloadGroupAvatars) {
    await groupStore.preloadGroupAvatars()
  }
  useMessageMediaStore().loadFromLocal()
  useNotificationStore().refreshFromLocal()
  refreshTabBarBadges()
}

/** 登出 / 重登前清空内存态（含 Map 型 Store，勿仅用 pinia $reset） */
export function resetAllBusinessStores(): void {
  useUserStore().reset()
  useFriendStore().reset()
  useConversationStore().reset()
  useMessageStore().reset()
  useGroupStore().reset()
  useGroupMemberStore().reset()
  useGroupJoinRequestStore().reset()
  useAiStore().reset()
  useNotificationStore().reset()
  useMessageMediaStore().reset()
  useCallStore().reset()
  useForwardStore().reset()
  usePageChatStore().reset()
  useMomentStore().reset()
}