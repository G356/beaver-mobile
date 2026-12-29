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

import { request } from '@/utils/request/request'
import { baseUrl } from '@/env.json'
import type {
  IGetSyncAllUsersReq,
  IGetSyncAllUsersRes,
  IGetSyncFriendsReq,
  IGetSyncFriendsRes,
  IGetSyncGroupInfoReq,
  IGetSyncGroupInfoRes,
  IGetSyncCircleInfoReq,
  IGetSyncCircleInfoRes,
  IGetSyncGroupMembersReq,
  IGetSyncGroupMembersRes,
  IGetSyncGroupRequestsReq,
  IGetSyncGroupRequestsRes,
  IGetSyncChatConversationsReq,
  IGetSyncChatConversationsRes,
  IGetSyncChatUserConversationsReq,
  IGetSyncChatUserConversationsRes,
  IGetSyncChatMessagesReq,
  IGetSyncChatMessagesRes,
  IGetSyncFriendVerifiesReq,
  IGetSyncFriendVerifiesRes,
  IGetSyncNotificationEventsReq,
  IGetSyncNotificationEventsRes,
  IGetSyncNotificationInboxesReq,
  IGetSyncNotificationInboxesRes,
  IGetSyncNotificationReadCursorsReq,
  IGetSyncNotificationReadCursorsRes,
  IGetSyncMessageMediasReq,
  IGetSyncMessageMediasRes,
} from '@/types/api/datasync'

const base = () => baseUrl

export const datasyncGetSyncAllUsersApi = (data: IGetSyncAllUsersReq) =>
  request<IGetSyncAllUsersRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/datasync/sync/v1/get_sync_all_users`,
  })

export const datasyncGetSyncFriendsApi = (data: IGetSyncFriendsReq) =>
  request<IGetSyncFriendsRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/datasync/sync/v1/get_sync_friends`,
  })

export const datasyncGetSyncGroupInfoApi = (data: IGetSyncGroupInfoReq) =>
  request<IGetSyncGroupInfoRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/datasync/sync/v1/get_sync_group_info`,
  })

export const datasyncGetSyncCircleInfoApi = (data: IGetSyncCircleInfoReq) =>
  request<IGetSyncCircleInfoRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/datasync/sync/v1/get_sync_circle_info`,
  })

export const datasyncGetSyncGroupMembersApi = (data: IGetSyncGroupMembersReq) =>
  request<IGetSyncGroupMembersRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/datasync/sync/v1/get_sync_group_members`,
  })

export const datasyncGetSyncGroupRequestsApi = (data: IGetSyncGroupRequestsReq) =>
  request<IGetSyncGroupRequestsRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/datasync/sync/v1/get_sync_group_requests`,
  })

export const datasyncGetSyncChatConversationsApi = (data: IGetSyncChatConversationsReq) =>
  request<IGetSyncChatConversationsRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/datasync/sync/v1/get_sync_chat_conversations`,
  })

export const datasyncGetSyncChatUserConversationsApi = (data: IGetSyncChatUserConversationsReq) =>
  request<IGetSyncChatUserConversationsRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/datasync/sync/v1/get_sync_chat_user_conversations`,
  })

export const datasyncGetSyncChatMessagesApi = (data: IGetSyncChatMessagesReq) =>
  request<IGetSyncChatMessagesRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/datasync/sync/v1/get_sync_chat_messages`,
  })

export const datasyncGetSyncFriendVerifiesApi = (data: IGetSyncFriendVerifiesReq) =>
  request<IGetSyncFriendVerifiesRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/datasync/sync/v1/get_sync_friend_verifies`,
  })

export const datasyncGetSyncNotificationEventsApi = (data: IGetSyncNotificationEventsReq) =>
  request<IGetSyncNotificationEventsRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/datasync/sync/v1/get_sync_notification_events`,
  })

export const datasyncGetSyncNotificationInboxesApi = (data: IGetSyncNotificationInboxesReq) =>
  request<IGetSyncNotificationInboxesRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/datasync/sync/v1/get_sync_notification_inboxes`,
  })

export const datasyncGetSyncNotificationReadCursorsApi = (data: IGetSyncNotificationReadCursorsReq) =>
  request<IGetSyncNotificationReadCursorsRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/datasync/sync/v1/get_sync_notification_read_cursors`,
  })

export const datasyncGetSyncMessageMediasApi = (data: IGetSyncMessageMediasReq) =>
  request<IGetSyncMessageMediasRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/datasync/sync/v1/get_sync_message_medias`,
  })