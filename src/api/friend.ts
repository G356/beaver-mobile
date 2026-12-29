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
  IGetFriendsListByIdsReq,
  IGetFriendsListByIdsRes,
  IGetFriendVerifiesListByIdsReq,
  IGetFriendVerifiesListByIdsRes,
} from '@/types/api/friend'
import type {
  IAddFriendReq,
  INoticeUpdateReq,
  INoticeUpdateRes,
  ISearchReq,
  ISearchRes,
  IValiFriendReq,
  IValidListReq,
  IValidListRes,
} from '@/types/ajax/friend'

const base = () => baseUrl

export const getFriendsListByIdsApi = (data: IGetFriendsListByIdsReq) =>
  request<IGetFriendsListByIdsRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/friend/v1/get_friends_list_by_ids`,
  })

export const getFriendVerifiesListByIdsApi = (data: IGetFriendVerifiesListByIdsReq) =>
  request<IGetFriendVerifiesListByIdsRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/friend/v1/get_friend_verifies_list_by_ids`,
  })

export const getSearchFriendApi = (data: ISearchReq) =>
  request<ISearchRes>({
    method: 'GET',
    data,
    url: `${base()}/beaver/api/relation/friend/v1/search`,
  })

export const applyAddFriendApi = (data: IAddFriendReq) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/friend/v1/add_friend`,
  })

export const getValidListApi = (data: IValidListReq) =>
  request<IValidListRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/friend/v1/valid_list`,
  })

export const valiFriendApi = (data: IValiFriendReq) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/friend/v1/valid`,
  })

export const updateRemarkNameApi = (data: INoticeUpdateReq) =>
  request<INoticeUpdateRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/relation/friend/v1/update_notice`,
  })

export const deleteFriendApi = (data: { friendId: string }) =>
  request<Record<string, never>>({
    method: 'DELETE',
    data,
    url: `${base()}/beaver/api/relation/friend/v1/friend`,
  })