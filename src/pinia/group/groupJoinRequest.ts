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
import type { IGroupJoinRequestSyncItem } from '@/types/api/group'
import { groupJoinRequestBusiness } from '@/core/business/group/groupJoinRequest'
import { useAppStore } from '@/pinia/app/app'

/** 对标 Flutter GroupJoinRequestStore（入群申请以本地库为准） */
export const useGroupJoinRequestStore = defineStore('useGroupJoinRequestStore', {
  state: () => ({
    version: 0,
  }),

  getters: {
    getPendingJoinRequests: () =>
      (idOrConversationId: string): IGroupJoinRequestSyncItem[] =>
        groupJoinRequestBusiness.listPendingByGroupId(idOrConversationId),
  },

  actions: {
    reset() {
      this.version = 0
    },

    bump() {
      this.version += 1
    },

    async handleJoinRequest(
      idOrConversationId: string,
      requestId: number,
      status: 1 | 2,
    ) {
      const res = await groupJoinRequestBusiness.updateRequestStatus(
        requestId,
        status,
        idOrConversationId || undefined,
      )
      if (res.code === 0) {
        this.bump()
        await useAppStore().refreshData()
      }
      return res
    },
  },
})