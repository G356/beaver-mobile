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
  IGroupSyncReq,
  IGroupSyncRes,
  IGroupMemberSyncReq,
  IGroupMemberSyncRes,
  IGroupJoinRequestSyncReq,
  IGroupJoinRequestSyncRes,
} from '@/types/api/group'
import type {
  IGroupCreateReq,
  IGroupCreateRes,
  IGroupMemberAddReq,
  IGroupMemberRemoveReq,
  IGroupDeleteReq,
  IGroupQuitReq,
  IGroupInfoReq,
  IGroupInfoRes,
  IUpdateGroupInfoReq,
  IUpdateGroupInfoRes,
  IGroupJoinReq,
  IGroupJoinRes,
  IResolveGroupInviteReq,
  IResolveGroupInviteRes,
  IGroupJoinRequestHandleReq,
  IGroupJoinRequestHandleRes,
  IGroupJoinRequestListReq,
  IGroupJoinRequestListRes,
} from '@/types/ajax/group'

const base = () => baseUrl

export const groupSyncApi = (data: IGroupSyncReq) =>
  request<IGroupSyncRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/group/v1/sync`,
  })

export const groupMemberSyncApi = (data: IGroupMemberSyncReq) =>
  request<IGroupMemberSyncRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/group/v1/member_sync`,
  })

export const groupJoinRequestSyncApi = (data: IGroupJoinRequestSyncReq) =>
  request<IGroupJoinRequestSyncRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/group/v1/join_request_sync`,
  })

export const createGroupApi = (data: IGroupCreateReq) =>
  request<IGroupCreateRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/group/v1/create`,
  })

export const addGroupMemberApi = (data: IGroupMemberAddReq) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/group/v1/member_add`,
  })

export const removeGroupMemberApi = (data: IGroupMemberRemoveReq) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/group/v1/member_remove`,
  })

export const deleteGroupApi = (data: IGroupDeleteReq) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/group/v1/delete`,
  })

export const quitGroupApi = (data: IGroupQuitReq) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/group/v1/quit`,
  })

export const getGroupInfoApi = (data: IGroupInfoReq) =>
  request<IGroupInfoRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/group/v1/info`,
  })

export const updateGroupInfoApi = (data: IUpdateGroupInfoReq) =>
  request<IUpdateGroupInfoRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/group/v1/update`,
  })

export const joinGroupApi = (data: IGroupJoinReq) =>
  request<IGroupJoinRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/group/v1/join`,
  })

export const resolveGroupInviteApi = (data: IResolveGroupInviteReq) =>
  request<IResolveGroupInviteRes>({
    method: 'GET',
    url: `${base()}/beaver/api/relation/group/v1/invite_code?code=${encodeURIComponent(data.code)}`,
  })

export const getGroupJoinRequestListApi = (data: IGroupJoinRequestListReq) =>
  request<IGroupJoinRequestListRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/group/v1/join_request_list`,
  })

export const handleGroupJoinRequestApi = (data: IGroupJoinRequestHandleReq) =>
  request<IGroupJoinRequestHandleRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/group/v1/join_request_handle`,
  })