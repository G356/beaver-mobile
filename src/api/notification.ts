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
  IGetInboxListReq,
  IGetInboxListRes,
  IGetNotificationEventsByIdsReq,
  IGetNotificationEventsByIdsRes,
  IGetNotificationInboxByIdsReq,
  IGetNotificationInboxByIdsRes,
  IMarkReadByCategoryReq,
  IMarkReadByEventReq,
  IGetNotificationReadCursorsReq,
  IGetNotificationReadCursorsRes,
} from '@/types/api/notification'

const base = () => baseUrl

export const getNotificationEventsByIdsApi = (data: IGetNotificationEventsByIdsReq) =>
  request<IGetNotificationEventsByIdsRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/notification/event/v1/get_events_by_ids`,
  })

export const getNotificationInboxByIdsApi = (data: IGetNotificationInboxByIdsReq) =>
  request<IGetNotificationInboxByIdsRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/notification/inbox/v1/get_inbox_by_ids`,
  })

export const getInboxListApi = (data: IGetInboxListReq) =>
  request<IGetInboxListRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/notification/inbox/v1/get_inbox_list`,
  })

export const markReadByCategoryApi = (data: IMarkReadByCategoryReq) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/notification/read/v1/mark_read_by_category`,
  })

export const markReadByEventApi = (data: IMarkReadByEventReq) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/notification/read/v1/mark_read_by_event`,
  })

export const getNotificationReadCursorsApi = (data: IGetNotificationReadCursorsReq) =>
  request<IGetNotificationReadCursorsRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/notification/read/v1/get_read_cursors`,
  })