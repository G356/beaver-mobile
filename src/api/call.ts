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

import { request } from '@/utils/request/request'
import { getBaseUrl } from '@/common/config/env'

const base = () => getBaseUrl()

export interface IStartCallReq {
  conversationId: string
  callType: number
  callMode: number
}

export interface ICallInfoRes {
  roomId: string
  roomToken: string
  liveKitUrl: string
  conversationId?: string
  callerName?: string
  callerAvatar?: string
  isIncoming?: boolean
  callType?: string
}

export const getCallInfoApi = (roomId: string) =>
  request<ICallInfoRes>({
    method: 'POST',
    data: { roomId },
    url: `${base()}/beaver-call/api/call/call/v1/token`,
  })

export const acceptCallApi = (roomId: string) =>
  request<boolean>({
    method: 'POST',
    data: { roomId },
    url: `${base()}/beaver-call/api/call/call/v1/token`,
  })

export const rejectCallApi = (roomId: string) =>
  request<boolean>({
    method: 'POST',
    data: { roomId },
    url: `${base()}/beaver-call/api/call/call/v1/hangup`,
  })

export const inviteParticipantsApi = (data: { roomId: string; userIds: string[] }) =>
  request<boolean>({
    method: 'POST',
    data,
    url: `${base()}/beaver-call/api/call/call/v1/invite`,
  })

export const startCallApi = (data: IStartCallReq) =>
  request<ICallInfoRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver-call/api/call/call/v1/start`,
  })

export const endCallApi = (data: { roomId: string }) =>
  request<boolean>({
    method: 'POST',
    data,
    url: `${base()}/beaver-call/api/call/call/v1/hangup`,
  })

export interface ICallHistoryItem {
  id: string
  conversationId: string
  callerName?: string
  receiverName?: string
  callType?: string
  isIncoming?: boolean
  isMissed?: boolean
  startTime?: string
  duration?: number
}

export const getCallHistoryApi = () =>
  request<ICallHistoryItem[]>({
    method: 'GET',
    url: `${base()}/beaver-call/api/call/call/v1/history`,
  })