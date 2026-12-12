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
import { StorageUtil } from '@/utils/storage/storageUtil'
import { getDeviceProfile, initDeviceProfile } from '@/utils/device/deviceProfile'

/** 本仓库仅发行 H5 / 小程序：本地区分容器（文件预加载等），不是北向公参 */
export const getPlatform = (): 'h5' | 'mp' => {
  // #ifdef H5
  return 'h5'
  // #endif
  // #ifdef MP
  return 'mp'
  // #endif
  return 'h5'
}

/** 北向 deviceMode：H5 → web，小程序 → miniapp */
export const getClientMode = (): 'web' | 'miniapp' => {
  // #ifdef H5
  return 'web'
  // #endif
  // #ifdef MP
  return 'miniapp'
  // #endif
  return 'web'
}

export const appVersion = (): string => '1.0.0'

/** 北向公参：device-id + deviceMode + deviceOs */
export const getCommonHeader = async (): Promise<Record<string, string>> => {
  const token = StorageUtil.getString('token')
  const deviceId = await StorageUtil.getDeviceId()
  const timestamp = formatTimestamp(new Date())
  initDeviceProfile()
  const profile = getDeviceProfile()
  const headers: Record<string, string> = {
    'device-id': deviceId,
    deviceMode: getClientMode(),
    deviceOs: profile.deviceOs,
    version: appVersion(),
    timestamp,
    env: 'prod',
    uuid: uuidv4(),
  }
  if (token) {
    headers.token = token
  }
  return headers
}

/** WebSocket query：H5 常无法带自定义头，deviceId 放 query */
export const buildWsConnectQuery = async (token: string, userId: string): Promise<string> => {
  const deviceId = await StorageUtil.getDeviceId()
  return [
    `token=${encodeURIComponent(token)}`,
    `userId=${encodeURIComponent(userId)}`,
    `deviceId=${encodeURIComponent(deviceId)}`,
  ].join('&')
}

function formatTimestamp(date: Date): string {
  const pad = (n: number, len = 2) => String(n).padStart(len, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`
}