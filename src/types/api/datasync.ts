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

export interface IUserVersionItem {
  userId: string
  version: number
}

export interface IGetSyncAllUsersReq {
  type?: string
  since?: number
}

export interface IGetSyncAllUsersRes {
  userVersions: IUserVersionItem[]
  serverTimestamp: number
}

export interface IFriendVersionItem {
  friendId: string
  version: number
}

export interface IGetSyncFriendsReq {
  since?: number
}

export interface IGetSyncFriendsRes {
  friendVersions: IFriendVersionItem[]
  serverTimestamp: number
}

export interface IFriendVerifyVersionItem {
  verifyId: string
  version: number
}

export interface IGetSyncFriendVerifiesReq {
  since?: number
}

export interface IGetSyncFriendVerifiesRes {
  friendVerifyVersions: IFriendVerifyVersionItem[]
  serverTimestamp: number
}

export interface IGroupInfoVersionItem {
  groupId: string
  version: number
}

export interface IGetSyncGroupInfoReq {
  since?: number
}

export interface IGetSyncGroupInfoRes {
  groupVersions: IGroupInfoVersionItem[]
  serverTimestamp: number
}

export interface ICircleInfoVersionItem {
  circleId: string
  version: number
}

export interface IGetSyncCircleInfoReq {
  since?: number
}

export interface IGetSyncCircleInfoRes {
  circleVersions: ICircleInfoVersionItem[]
  serverTimestamp: number
}

export interface IGroupMembersVersionItem {
  groupId: string
  version: number
}

export interface IGetSyncGroupMembersReq {
  since?: number
}

export interface IGetSyncGroupMembersRes {
  groupVersions: IGroupMembersVersionItem[]
  serverTimestamp: number
}

export interface IGroupRequestsVersionItem {
  groupId: string
  version: number
}

export interface IGetSyncGroupRequestsReq {
  since?: number
}

export interface IGetSyncGroupRequestsRes {
  groupVersions: IGroupRequestsVersionItem[]
  serverTimestamp: number
}

export interface IConversationVersionItem {
  conversationId: string
  version: number
}

export interface IGetSyncChatConversationsReq {
  since?: number
}

export interface IGetSyncChatConversationsRes {
  conversationVersions: IConversationVersionItem[]
  serverTimestamp: number
}

export interface IUserConversationVersionItem {
  conversationId: string
  version: number
}

export interface IGetSyncChatUserConversationsReq {
  since?: number
}

export interface IGetSyncChatUserConversationsRes {
  userConversationVersions: IUserConversationVersionItem[]
  serverTimestamp: number
}

export interface IChatMessageVersionItem {
  conversationId: string
  seq: number
}

export interface IGetSyncChatMessagesReq {
  since?: number
}

export interface IGetSyncChatMessagesRes {
  messageVersions: IChatMessageVersionItem[]
  serverTimestamp: number
}

export interface IDsSyncCursor {
  module: string
  version: number
  updatedAt: number
}

export interface IDsModuleSyncStatus {
  module: string
  conversationId: string
  version?: number
  seq?: number
}

export interface INotificationEventVersionItem {
  eventId: string
  version: number
}

export interface IGetSyncNotificationEventsReq {
  sinceVersion?: number
}

export interface IGetSyncNotificationEventsRes {
  eventVersions: INotificationEventVersionItem[]
  maxVersion: number
  serverTimestamp: number
}

export interface INotificationInboxVersionItem {
  eventId: string
  version: number
}

export interface IGetSyncNotificationInboxesReq {
  sinceVersion?: number
}

export interface IGetSyncNotificationInboxesRes {
  inboxVersions: INotificationInboxVersionItem[]
  maxVersion: number
  serverTimestamp: number
}

export interface INotificationReadCursorVersionItem {
  category: string
  version: number
}

export interface IGetSyncNotificationReadCursorsReq {
  sinceVersion?: number
}

export interface IGetSyncNotificationReadCursorsRes {
  cursorVersions: INotificationReadCursorVersionItem[]
  maxVersion: number
  serverTimestamp: number
}

export interface IGetSyncMessageMediasReq {
  since?: number
}

export interface IGetSyncMessageMediasRes {
  messageIds: string[]
  serverTimestamp: number
}