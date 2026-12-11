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

const DEVICE_ID_KEY = 'uni_device_id'

export class StorageUtil {
  static getString(key: string): string {
    const raw = uni.getStorageSync(key)
    if (raw === undefined || raw === null || raw === '') {
      return ''
    }
    return typeof raw === 'string' ? raw : String(raw)
  }

  static setString(key: string, value: string): void {
    uni.setStorageSync(key, value)
  }

  static remove(key: string): void {
    uni.removeStorageSync(key)
  }

  static getJson<T>(key: string): T | null {
    const raw = uni.getStorageSync(key)
    if (raw === undefined || raw === null || raw === '') {
      return null
    }
    if (typeof raw === 'object') {
      return raw as T
    }
    try {
      return JSON.parse(String(raw)) as T
    } catch {
      return null
    }
  }

  static setJson(key: string, value: unknown): void {
    uni.setStorageSync(key, value)
  }

  static async getDeviceId(): Promise<string> {
    let deviceId = this.getString(DEVICE_ID_KEY)
    if (!deviceId) {
      deviceId = uuidv4()
      this.setString(DEVICE_ID_KEY, deviceId)
    }
    return deviceId
  }

  static clearExcept(keys: string[]): void {
    const keep = new Set(keys)
    try {
      const info = uni.getStorageInfoSync()
      for (const key of info.keys) {
        if (!keep.has(key)) {
          uni.removeStorageSync(key)
        }
      }
    } catch {
      // ignore
    }
  }
}