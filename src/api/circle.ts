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
  ICircleSyncReq,
  ICircleSyncRes,
  ICreateCircleCommentReq,
  ICreateCircleReq,
  ICreateCircleRes,
  ICreatePostReq,
  ICreatePostRes,
  IGetCircleCommentListRes,
  IGetCircleDetailRes,
  IGetCircleMembersRes,
  IGetMyCircleListRes,
  IGetPostDetailRes,
  IGetPostListRes,
  IJoinCircleReq,
  IJoinCircleRes,
  IResolveCircleInviteRes,
} from '@/types/api/circle'

const base = () => baseUrl

export const getMyCircleListApi = (page = 1, limit = 50) =>
  request<IGetMyCircleListRes>({
    method: 'GET',
    url: `${base()}/beaver-social/api/social/circle/v1/mine?page=${page}&limit=${limit}`,
  })

export const createCircleApi = (data: ICreateCircleReq) =>
  request<ICreateCircleRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver-social/api/social/circle/v1/create`,
  })

export const circleSyncApi = (data: ICircleSyncReq) =>
  request<ICircleSyncRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver-social/api/social/circle/v1/sync`,
  })

export const getCircleDetailApi = (circleId: string) =>
  request<IGetCircleDetailRes>({
    method: 'GET',
    url: `${base()}/beaver-social/api/social/circle/v1/detail?circleId=${encodeURIComponent(circleId)}`,
  })

export const joinCircleApi = (data: IJoinCircleReq) =>
  request<IJoinCircleRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver-social/api/social/circle/v1/join`,
  })

export const resolveCircleInviteApi = (code: string) =>
  request<IResolveCircleInviteRes>({
    method: 'GET',
    url: `${base()}/beaver-social/api/social/circle/v1/invite_code?code=${encodeURIComponent(code)}`,
  })

export const getPostListApi = (circleId: string, page: number, limit: number) =>
  request<IGetPostListRes>({
    method: 'GET',
    url: `${base()}/beaver-social/api/social/post/v1/list?circleId=${encodeURIComponent(circleId)}&page=${page}&limit=${limit}`,
  })

export const getPostDetailApi = (postId: string) =>
  request<IGetPostDetailRes>({
    method: 'GET',
    url: `${base()}/beaver-social/api/social/post/v1/detail?postId=${encodeURIComponent(postId)}`,
  })

export const createPostApi = (data: ICreatePostReq) =>
  request<ICreatePostRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver-social/api/social/post/v1/create`,
  })

export const likePostApi = (postId: string, status: boolean) =>
  request<Record<string, never>>({
    method: 'POST',
    data: { postId, status },
    url: `${base()}/beaver-social/api/social/post/v1/like`,
  })

export const createCircleCommentApi = (data: ICreateCircleCommentReq) =>
  request<{ commentId: string }>({
    method: 'POST',
    data,
    url: `${base()}/beaver-social/api/social/comment/v1/create`,
  })

export const getCircleCommentListApi = (
  postId: string,
  page: number,
  limit: number,
  parentId?: string,
) =>
  request<IGetCircleCommentListRes>({
    method: 'GET',
    url: parentId
      ? `${base()}/beaver-social/api/social/comment/v1/list?postId=${encodeURIComponent(postId)}&page=${page}&limit=${limit}&parentId=${encodeURIComponent(parentId)}`
      : `${base()}/beaver-social/api/social/comment/v1/list?postId=${encodeURIComponent(postId)}&page=${page}&limit=${limit}`,
  })

export const getCircleMembersApi = (circleId: string, page = 1, limit = 100) =>
  request<IGetCircleMembersRes>({
    method: 'GET',
    url: `${base()}/beaver-social/api/social/circle/v1/members?circleId=${encodeURIComponent(circleId)}&page=${page}&limit=${limit}`,
  })

export const quitCircleApi = (circleId: string) =>
  request<Record<string, never>>({
    method: 'POST',
    data: { circleId },
    url: `${base()}/beaver-social/api/social/circle/v1/quit`,
  })

export const deleteCircleApi = (circleId: string) =>
  request<Record<string, never>>({
    method: 'GET',
    url: `${base()}/beaver-social/api/social/circle/v1/delete?circleId=${encodeURIComponent(circleId)}`,
  })

export const removeCircleMembersApi = (circleId: string, userIds: string[]) =>
  request<Record<string, never>>({
    method: 'POST',
    data: { circleId, userIds },
    url: `${base()}/beaver-social/api/social/circle/v1/member_remove`,
  })

export const inviteCircleMembersApi = (circleId: string, userIds: string[]) =>
  request<Record<string, never>>({
    method: 'POST',
    data: { circleId, userIds },
    url: `${base()}/beaver-social/api/social/circle/v1/invite`,
  })

export const deleteCircleCommentApi = (commentId: string) =>
  request<Record<string, never>>({
    method: 'GET',
    url: `${base()}/beaver-social/api/social/comment/v1/delete?commentId=${encodeURIComponent(commentId)}`,
  })