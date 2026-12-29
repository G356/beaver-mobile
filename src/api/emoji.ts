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
  IAddEmojiReq,
  IAddEmojiRes,
  IUpdateFavoriteEmojiReq,
  IUpdateFavoriteEmojiRes,
  IGetEmojisListReq,
  IGetEmojisListRes,
  IGetEmojiPackagesReq,
  IGetEmojiPackagesRes,
  IGetEmojiPackageDetailReq,
  IGetEmojiPackageDetailRes,
  IUpdateFavoriteEmojiPackageReq,
  IUpdateFavoriteEmojiPackageRes,
  IGetUserFavoritePackagesReq,
  IGetUserFavoritePackagesRes,
} from '@/types/ajax/emoji'

const asset = (path: string) => `${baseUrl}/beaver/api/asset/emoji/v1/${path}`

export const addEmojiApi = (data: IAddEmojiReq) =>
  request<IAddEmojiRes>({
    method: 'POST',
    data,
    url: asset('add'),
  })

export const updateFavoriteEmojiApi = (data: IUpdateFavoriteEmojiReq) =>
  request<IUpdateFavoriteEmojiRes>({
    method: 'POST',
    data,
    url: asset('favorite_emoji'),
  })

export const getEmojisListApi = (data: IGetEmojisListReq) =>
  request<IGetEmojisListRes>({
    method: 'POST',
    data,
    url: asset('favorite_list'),
  })

export const getEmojiPackagesApi = (data: IGetEmojiPackagesReq) =>
  request<IGetEmojiPackagesRes>({
    method: 'POST',
    data,
    url: asset('package_list'),
  })

export const getEmojiPackageDetailApi = (data: IGetEmojiPackageDetailReq) =>
  request<IGetEmojiPackageDetailRes>({
    method: 'POST',
    data,
    url: asset('package_info'),
  })

export const updateFavoriteEmojiPackageApi = (data: IUpdateFavoriteEmojiPackageReq) =>
  request<IUpdateFavoriteEmojiPackageRes>({
    method: 'POST',
    data,
    url: asset('package_favorite'),
  })

export const getUserFavoritePackagesApi = (data: IGetUserFavoritePackagesReq) =>
  request<IGetUserFavoritePackagesRes>({
    method: 'POST',
    data,
    url: asset('favorite_package_list'),
  })