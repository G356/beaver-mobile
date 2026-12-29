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
  IAddCommentReq,
  IAddCommentRes,
  ICreateMomentReq,
  ICreateMomentRes,
  IGetMomentsReq,
  IGetMomentsRes,
  ILikeMomentReq,
  ILikeMomentRes,
  IGetMomentInfoReq,
  IGetMomentInfoRes,
  IMomentCommentListReq,
  IMomentCommentListRes,
} from '@/types/ajax/moment'

const base = () => baseUrl
const social = (path: string) => `${base()}/beaver-social/api/social/${path}`

const mapCreateBody = (data: ICreateMomentReq) => ({
  content: data.content,
  files: data.files.map((file) => ({
    fileKey: file.fileName,
    type: 2,
  })),
})

export const createMomentApi = (data: ICreateMomentReq) =>
  request<ICreateMomentRes>({
    method: 'POST',
    data: mapCreateBody(data),
    url: social('feed/v1/create'),
  })

export const getMomentsListApi = (data: IGetMomentsReq) =>
  request<IGetMomentsRes>({
    method: 'POST',
    data,
    url: social('feed/v1/list'),
  })

export const likeMomentApi = (data: ILikeMomentReq) =>
  request<ILikeMomentRes>({
    method: 'POST',
    data: {
      momentId: String(data.momentId),
      status: data.status,
    },
    url: social('like/v1/set'),
  })

export const getMomentInfoApi = (data: IGetMomentInfoReq) =>
  request<IGetMomentInfoRes>({
    method: 'POST',
    data: { momentId: data.momentId },
    url: social('feed/v1/detail'),
  })

export const addMomentCommentApi = (data: IAddCommentReq) =>
  request<IAddCommentRes>({
    method: 'POST',
    data: {
      momentId: String(data.momentId),
      content: data.content,
      ...(data.replyTo != null ? { replyTo: String(data.replyTo) } : {}),
    },
    url: social('comment/v1/moment_create'),
  })

export const getMomentCommentsApi = (data: IMomentCommentListReq) =>
  request<IMomentCommentListRes>({
    method: 'POST',
    data: {
      momentId: data.momentId,
      page: data.page ?? 1,
      limit: data.limit ?? 20,
    },
    url: social('comment/v1/moment_list'),
  })