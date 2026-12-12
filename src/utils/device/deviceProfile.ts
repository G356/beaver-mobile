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

export interface IDeviceProfile {
  deviceOs: string
  deviceOsVersion: string
  deviceModel: string
  deviceName: string
}

let cachedProfile: IDeviceProfile | null = null

export const initDeviceProfile = (): IDeviceProfile => {
  if (cachedProfile) {
    return cachedProfile
  }
  try {
    const info = uni.getSystemInfoSync()
    cachedProfile = {
      deviceOs: mapDeviceOs(info),
      deviceOsVersion: mapOsVersion(info),
      deviceModel: (info.model || info.deviceModel || '').trim(),
      deviceName: mapDeviceName(info),
    }
  } catch {
    cachedProfile = {
      deviceOs: '',
      deviceOsVersion: '',
      deviceModel: '',
      deviceName: '',
    }
  }
  return cachedProfile
}

export const getDeviceProfile = (): IDeviceProfile => {
  return cachedProfile ?? initDeviceProfile()
}

function mapDeviceOs(info: UniApp.GetSystemInfoResult): string {
  const osName = `${info.osName || ''}`.toLowerCase()
  const uniPlatform = `${info.uniPlatform || ''}`.toLowerCase()
  const platform = `${info.platform || ''}`.toLowerCase()

  if (osName.includes('harmony') || osName.includes('ohos') || uniPlatform.includes('harmony')) {
    return 'harmonyos'
  }
  if (platform === 'ios' || osName.includes('ios')) {
    return 'ios'
  }
  if (platform === 'android' || osName.includes('android')) {
    return 'android'
  }
  if (platform === 'windows' || osName.includes('windows')) {
    return 'windows'
  }
  if (platform === 'mac' || osName.includes('mac')) {
    return 'macos'
  }
  if (platform === 'linux' || osName.includes('linux')) {
    return 'linux'
  }
  if (platform === 'h5' || uniPlatform === 'web') {
    if (osName.includes('ios')) {
      return 'ios'
    }
    if (osName.includes('android')) {
      return 'android'
    }
    if (osName.includes('windows')) {
      return 'windows'
    }
    if (osName.includes('mac') || osName.includes('os x')) {
      return 'macos'
    }
    if (osName.includes('linux')) {
      return 'linux'
    }
  }
  return platform
}

function mapOsVersion(info: UniApp.GetSystemInfoResult): string {
  const raw = `${info.osVersion || info.system || ''}`.trim()
  const match = raw.match(/(\d+(?:[._]\d+)*)/)
  return match ? match[1].replace(/_/g, '.') : raw
}

function mapDeviceName(info: UniApp.GetSystemInfoResult): string {
  const brand = `${info.brand || ''}`.trim()
  const model = `${info.model || ''}`.trim()
  if (brand && model) {
    return `${brand} ${model}`
  }
  return model || brand
}