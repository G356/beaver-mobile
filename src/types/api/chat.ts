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

export interface IChatSyncReq {
  conversationId: string
  fromSeq: number
  toSeq: number
  limit?: number
}

export interface IMessageSender {
  nickName: string
  avatar?: string
}

export interface IChatMessageItem {
  messageId: string
  conversationId: string
  conversationType: number
  sendUserId: string
  msgType: number
  targetMessageId?: string
  msgPreview: string
  msg: string
  seq: number
  createdAt: number
  sender: IMessageSender
  /** 1 正常 2 已撤回 3 已编辑（若服务端返回） */
  messageStatus?: number
}

export interface IChatSyncRes {
  messages: IChatMessageItem[]
}

/** 服务端 get_conversations_list_by_ids 返回的会话元数据 */
export interface IConversationByID {
  conversationId: string
  type: number
  maxSeq: number
  lastMessage?: string
  version: number
  createdAt: number
  updatedAt: number
}

/** 本地会话元数据（落盘时由服务端 type 归一化为 conversationType） */
export interface IConversationItem {
  conversationId: string
  conversationType: number
  title?: string
  avatar?: string
  maxSeq: number
  lastMessage?: string
  version: number
  createdAt: number
  updatedAt: number
}

export interface IGetConversationsListByIdsReq {
  conversationIds: string[]
}

export interface IGetConversationsListByIdsRes {
  conversations: IConversationByID[]
}

export interface IForwardMessageReq {
  messageIds: string[]
  targetId: string
  forwardMode: number
  forwardType: number
}

export interface IForwardMessageRes {
  messageId?: string
}

export interface IGetForwardDetailsReq {
  recordId: string
}

export interface IGetForwardDetailsRes {
  title: string
  list: IChatMessageItem[]
}

export interface IDeleteMessagesReq {
  messageIds: string[]
}

export interface IDeleteMessagesRes {
  success?: boolean
}

export interface IMarkMessageMediaReq {
  messageIds: string[]
}

export interface IMarkMessageMediaRes {
  success?: boolean
}

export interface IUserConversationSettingItem {
  userId: string
  conversationId: string
  isHidden: boolean
  isPinned: boolean
  isMuted: boolean
  userReadSeq: number
  version: number
  createdAt: number
  updatedAt: number
}

export interface IGetUserConversationSettingsListByIdsReq {
  conversationIds: string[]
}

export interface IGetUserConversationSettingsListByIdsRes {
  userConversationSettings: IUserConversationSettingItem[]
}