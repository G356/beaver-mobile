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

import type { IWsMessage } from '@/types/ws/command'
import { WsType } from '@/types/ws/command'
import { useGroupStore } from '@/pinia/group/group'
import { useGroupMemberStore } from '@/pinia/group/groupMember'
import { useUserStore } from '@/pinia/user/user'
import { useConversationStore } from '@/pinia/conversation/conversation'
import { refreshTabBarBadges } from '@/app/tabBar/tabBarBadge'
import { resolveConversationId, resolveGroupId } from '@/core/business/group/group'

export class GroupReceiver {
  private get groupStore() {
    return useGroupStore()
  }

  private get groupMemberStore() {
    return useGroupMemberStore()
  }

  private get userStore() {
    return useUserStore()
  }

  handleGroupOperation(wsMessage: IWsMessage) {
    const { data } = wsMessage.content

    switch (data.type) {
      case WsType.MESSAGE_GROUP_CREATE:
        void this.afterGroupChange(() => {
          const body = data.body || {}
          const id = body.conversationId || body.groupId
          if (id) {
            void this.groupStore.updateGroupsByIds([String(id)])
          }
        })
        break
      case WsType.GROUP_UPDATE:
        void this.afterGroupChange(() => {
          const gid = data.body?.groupId
          if (gid) {
            void this.groupStore.updateGroupsByIds([String(gid)])
          }
        })
        break
      case WsType.GROUP_MEMBER_UPDATE:
        void this.handleGroupMemberUpdate(data.body || {})
        break
      default:
        break
    }
  }

  private async afterGroupChange(task: () => void | Promise<void>) {
    await task()
    useConversationStore().loadFromLocal()
    refreshTabBarBadges()
  }

  private async handleGroupMemberUpdate(memberData: Record<string, unknown>) {
    const rawGroupId = String(memberData.groupId || '')
    if (!rawGroupId) {
      return
    }
    const apiGroupId = resolveGroupId(rawGroupId)
    const conversationId = resolveConversationId(rawGroupId)
    const type = String(memberData.type || '')
    const memberId = String(memberData.memberId || '')
    const operator = String(memberData.operator || '')
    const needFullInfo = memberData.needFullInfo === true

    if (type === 'joined' && needFullInfo) {
      await this.handleNewMemberJoined(apiGroupId, conversationId)
      return
    }

    if (memberId && memberId === this.userStore.userInfo.userId) {
      this.groupMemberStore.clearGroupMembers(conversationId)
      this.groupStore.removeGroup(conversationId)
      useConversationStore().loadFromLocal()
      refreshTabBarBadges()
      return
    }

    await this.groupMemberStore.fetchGroupMembers(conversationId)

    if (type === 'joined' && operator !== this.userStore.userInfo.userId) {
      void this.groupStore.updateGroupsByIds([apiGroupId])
    }

    useConversationStore().loadFromLocal()
    refreshTabBarBadges()
  }

  private async handleNewMemberJoined(apiGroupId: string, conversationId: string) {
    await this.groupStore.updateGroupsByIds([apiGroupId])
    await this.groupMemberStore.fetchGroupMembers(conversationId)
    useConversationStore().loadFromLocal()
    refreshTabBarBadges()
  }
}