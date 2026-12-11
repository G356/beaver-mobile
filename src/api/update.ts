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
import type {
  IReportVersionReq,
  IReportVersionRes,
  IGetLatestVersionReq,
  IGetLatestVersionRes,
} from '@/types/ajax/update'
import {
  getDeviceId,
  getAppId,
  getPlatformId,
  getArchId,
  getAppVersion,
} from '@/utils/update/update'

const base = () => getBaseUrl()

export const reportVersionApi = () => {
  const data: IReportVersionReq = {
    deviceId: getDeviceId(),
    appId: getAppId(),
    platformId: getPlatformId(),
    archId: getArchId(),
    version: getAppVersion(),
  }

  return request<IReportVersionRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/platform/update_public/v1/report`,
  })
}

export const getLatestVersionApi = () => {
  const data: IGetLatestVersionReq = {
    deviceId: getDeviceId(),
    appId: getAppId(),
    platformId: getPlatformId(),
    archId: getArchId(),
    version: getAppVersion(),
  }

  return request<IGetLatestVersionRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/platform/update_public/v1/latest`,
  })
}