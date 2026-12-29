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
  IChatSyncReq,
  IChatSyncRes,
  IGetConversationsListByIdsReq,
  IGetConversationsListByIdsRes,
  IGetUserConversationSettingsListByIdsReq,
  IGetUserConversationSettingsListByIdsRes,
  IForwardMessageReq,
  IForwardMessageRes,
  IGetForwardDetailsReq,
  IGetForwardDetailsRes,
  IDeleteMessagesReq,
  IDeleteMessagesRes,
  IMarkMessageMediaReq,
  IMarkMessageMediaRes,
} from '@/types/api/chat'
import type { IMuteChatReq, IPinnedChatReq, IRecallMessageReq } from '@/types/ajax/chat'

const base = () => baseUrl

export const chatSyncApi = (data: IChatSyncReq) =>
  request<IChatSyncRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/message/chat/v1/sync`,
  })

export const getConversationsListByIdsApi = (data: IGetConversationsListByIdsReq) =>
  request<IGetConversationsListByIdsRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/message/chat/v1/get_conversations_list_by_ids`,
  })

export const getUserConversationSettingsListByIdsApi = (
  data: IGetUserConversationSettingsListByIdsReq,
) =>
  request<IGetUserConversationSettingsListByIdsRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/message/chat/v1/get_user_conversation_settings_list_by_ids`,
  })

export const pinnedChatApi = (data: IPinnedChatReq) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/message/chat/v1/pinned_chat`,
  })

export const muteChatApi = (data: IMuteChatReq) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/message/chat/v1/mute_chat`,
  })

export const recallMessageApi = (data: IRecallMessageReq) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/message/chat/v1/recall`,
  })

export const updateReadSeqApi = (data: {
  conversationId: string
  readSeq: number
}) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/message/chat/v1/update_read_seq`,
  })

export const forwardMessageApi = (data: IForwardMessageReq) =>
  request<IForwardMessageRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/message/chat/v1/forward`,
  })

export const getForwardDetailsApi = (params: IGetForwardDetailsReq) =>
  request<IGetForwardDetailsRes>({
    method: 'GET',
    url: `${base()}/beaver/api/message/chat/v1/get_forward_details`,
    data: params,
  })

export const deleteMessagesApi = (data: IDeleteMessagesReq) =>
  request<IDeleteMessagesRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/message/chat/v1/delete_messages`,
  })

export const markMessageMediaApi = (data: IMarkMessageMediaReq) =>
  request<IMarkMessageMediaRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/message/chat/v1/mark_message_media`,
  })

export const hideChatApi = (data: { conversationId: string; isHidden: boolean }) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/message/chat/v1/hide_chat`,
  })