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
import type { IUpdateInfoReq, IUpdateEmailReq } from '@/types/ajax/user'
import type { IUserSyncReq, IUserSyncRes } from '@/types/api/user'

const base = () => baseUrl

export const userSyncApi = (data: IUserSyncReq) =>
  request<IUserSyncRes>({
    method: 'POST',
    data: { userVersions: data.userVersions },
    url: `${base()}/beaver/api/account/user/v1/sync`,
  })

export const updateInfoApi = (data: IUpdateInfoReq) => {
  const body: Record<string, string | number> = {}
  if (data.nickName !== undefined) body.nickName = data.nickName
  if (data.fileName !== undefined) body.avatar = data.fileName
  if (data.abstract !== undefined) body.abstract = data.abstract
  if (data.gender !== undefined) body.gender = data.gender
  return request<Record<string, never>>({
    method: 'POST',
    data: body,
    url: `${base()}/beaver/api/account/user/v1/update_info`,
  })
}

export const updateEmailApi = (data: IUpdateEmailReq) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/account/user/v1/update_email`,
  })

export const updatePasswordApi = (data: { oldPassword: string; newPassword: string }) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/account/auth/v1/update_password`,
  })