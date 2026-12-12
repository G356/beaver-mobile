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

import { StorageUtil } from '@/utils/storage/storageUtil'
import { appVersion } from '@/common/config/header'
import { getDeviceProfile, initDeviceProfile } from '@/utils/device/deviceProfile'

function encodeUAToken(value: string): string {
  return encodeURIComponent(value)
}

/**
 * App 原生壳注入 BeaverMobile UA（对标 Flutter）
 */
export const applyBeaverMobileUserAgent = async (): Promise<void> => {
  // #ifdef APP-PLUS
  initDeviceProfile()
  const profile = getDeviceProfile()
  const deviceId = await StorageUtil.getDeviceId()
  const version = appVersion()
  const os = profile.deviceOs || 'android'
  const arch = 'arm64'
  const model = (profile.deviceModel || os).replace(/\s+/g, '-')
  const osVersion = profile.deviceOsVersion || '0'
  const name = encodeUAToken(profile.deviceName || model)
  const ua = `BeaverMobile/${version} (${os}; ${arch}) device_id/${deviceId} model/${model} os/${osVersion} name/${name}`
  try {
    if (typeof plus !== 'undefined' && plus.navigator?.setUserAgent) {
      plus.navigator.setUserAgent(ua)
    }
  } catch {
    // ignore
  }
  // #endif

  // #ifdef APP-HARMONY
  initDeviceProfile()
  const profileHarmony = getDeviceProfile()
  const deviceIdHarmony = await StorageUtil.getDeviceId()
  const versionHarmony = appVersion()
  const osHarmony = profileHarmony.deviceOs || 'harmonyos'
  const modelHarmony = (profileHarmony.deviceModel || osHarmony).replace(/\s+/g, '-')
  const osVersionHarmony = profileHarmony.deviceOsVersion || '0'
  const nameHarmony = encodeUAToken(profileHarmony.deviceName || modelHarmony)
  const uaHarmony = `BeaverMobile/${versionHarmony} (${osHarmony}; arm64) device_id/${deviceIdHarmony} model/${modelHarmony} os/${osVersionHarmony} name/${nameHarmony}`
  try {
    if (typeof plus !== 'undefined' && plus.navigator?.setUserAgent) {
      plus.navigator.setUserAgent(uaHarmony)
    }
  } catch {
    // ignore
  }
  // #endif
}