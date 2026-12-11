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

import { v4 as uuidv4 } from 'uuid'
import { APP_SOURCE } from '@/common/config/env'
import { StorageUtil } from '@/shared/utils/storageUtil'
import { getLocal } from '@/utils/local'

export const getPlatform = (): string => {
  // #ifdef H5
  return 'h5'
  // #endif
  // #ifdef MP-WEIXIN
  return 'mp-weixin'
  // #endif
  // #ifdef APP-PLUS
  return 'app-plus'
  // #endif
  return 'unknown'
}

export const appVersion = (): string => {
  try {
    // #ifdef APP-PLUS
    if (typeof plus !== 'undefined' && plus.runtime?.version) {
      return plus.runtime.version
    }
    // #endif
  } catch {
    // ignore
  }
  return '1.0.0'
}

export const getCommonHeader = async (): Promise<Record<string, string>> => {
  const token = getLocal('token')
  const deviceId = await StorageUtil.getDeviceId()
  const timestamp = formatTimestamp(new Date())
  const headers: Record<string, string> = {
    source: APP_SOURCE,
    version: appVersion(),
    timestamp,
    env: 'prod',
    deviceId,
    platform: getPlatform(),
    uuid: uuidv4(),
  }
  if (token) {
    headers.token = token
  }
  return headers
}

function formatTimestamp(date: Date): string {
  const pad = (n: number, len = 2) => String(n).padStart(len, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`
}