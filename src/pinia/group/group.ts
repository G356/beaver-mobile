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

import { defineStore } from 'pinia'
import type { IGroupInfo } from '@/types/ajax/group'
import { groupBusiness, resolveConversationId, resolveGroupId } from '@/core/business/group/group'
import { preloadFiles } from '@/utils/file/cache'

/** 对标 Flutter GroupStore：仅群资料镜像 */
export const useGroupStore = defineStore('useGroupStore', {
  state: () => ({
    groupMap: {} as Record<string, IGroupInfo>,
    version: 0,
  }),

  getters: {
    groupList: (state): IGroupInfo[] => Object.values(state.groupMap),

    getGroupById: (state) => (idOrConversationId: string): IGroupInfo | undefined => {
      if (!idOrConversationId) {
        return undefined
      }
      const direct = state.groupMap[idOrConversationId]
      if (direct) {
        return direct
      }
      const conversationId = resolveConversationId(idOrConversationId)
      return state.groupMap[conversationId]
    },
  },

  actions: {
    reset() {
      this.groupMap = {}
      this.version = 0
    },

    loadFromLocal() {
      const next: Record<string, IGroupInfo> = {}
      for (const group of groupBusiness.getGroupListForUi()) {
        next[group.conversationId] = group
      }
      this.groupMap = next
      this.version += 1
    },

    async preloadGroupAvatars() {
      const fileNames = this.groupList
        .map(g => g.avatar)
        .filter((f): f is string => Boolean(f))
      if (fileNames.length) {
        await preloadFiles(fileNames)
      }
    },

    async updateGroupsByIds(groupIds: string[]) {
      if (!groupIds.length) {
        return
      }
      const groups = await groupBusiness.fetchGroupsByIds(groupIds)
      if (!groups.length) {
        return
      }
      const next = { ...this.groupMap }
      for (const group of groups) {
        next[group.conversationId] = group
      }
      this.groupMap = next
      this.version += 1
    },

    async updateGroupInfo(idOrConversationId: string) {
      const apiGroupId = resolveGroupId(idOrConversationId)
      await this.updateGroupsByIds([apiGroupId])
    },

    removeGroup(idOrConversationId: string) {
      const conversationId = resolveConversationId(idOrConversationId)
      if (!this.groupMap[conversationId]) {
        return
      }
      const next = { ...this.groupMap }
      delete next[conversationId]
      this.groupMap = next
      this.version += 1
      groupBusiness.removeLocal(idOrConversationId)
    },
  },
})