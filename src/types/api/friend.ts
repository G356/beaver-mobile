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

export interface IFriendSyncItem {
  friendId: string
  sendUserId: string
  revUserId: string
  sendUserNotice?: string
  revUserNotice?: string
  source?: string
  isDeleted: boolean
  version: number
  createdAt?: number
  updatedAt?: number
}

export interface IGetFriendsListByIdsReq {
  friendIds: string[]
}

export interface IGetFriendsListByIdsRes {
  friends: IFriendSyncItem[]
}

export interface IFriendVerifySyncItem {
  verifyId: string
  sendUserId: string
  revUserId: string
  message?: string
  status: number
  version: number
}

export interface IGetFriendVerifiesListByIdsReq {
  verifyIds: string[]
}

export interface IGetFriendVerifiesListByIdsRes {
  friendVerifies: IFriendVerifySyncItem[]
}