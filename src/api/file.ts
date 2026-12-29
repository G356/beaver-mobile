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

import { baseUrl } from '@/env.json'
import { StorageUtil } from '@/utils/storage/storageUtil'
import { request } from '@/utils/request/request'

const base = () => baseUrl

export const previewOnlineFileApi = (fileKey: string) => {
  if (!fileKey) {
    return ''
  }
  if (fileKey.startsWith('http://') || fileKey.startsWith('https://')) {
    return fileKey
  }
  return `${base()}/beaver/api/asset/file_public/v1/preview?fileKey=${encodeURIComponent(fileKey)}`
}

let cachedUploadToken = ''
let cachedUploadExpireAt = 0
let uploadTokenInflight: Promise<string> | null = null

async function ensureUploadToken(): Promise<string> {
  const now = Date.now()
  if (cachedUploadToken && now < cachedUploadExpireAt - 60_000) {
    return cachedUploadToken
  }
  if (uploadTokenInflight) {
    return uploadTokenInflight
  }
  uploadTokenInflight = request<{ uploadToken: string; expiresIn: number }>({
    method: 'POST',
    data: {},
    url: `${base()}/beaver/api/account/asset/v1/upload_token`,
  }).then((res) => {
    if (res.code !== 0 || !res.result?.uploadToken) {
      throw new Error(res.msg || 'upload token failed')
    }
    cachedUploadToken = res.result.uploadToken
    const expiresIn = res.result.expiresIn > 0 ? res.result.expiresIn : 600
    cachedUploadExpireAt = now + expiresIn * 1000
    return cachedUploadToken
  }).finally(() => {
    uploadTokenInflight = null
  })
  return uploadTokenInflight
}

export interface IFileUploadResult {
  fileUrl: string
  fileName?: string
}

export const uploadFileApi = async (filePath: string): Promise<IFileUploadResult> => {
  const uploadToken = await ensureUploadToken()
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: `${base()}/beaver/api/asset/file_public/v1/upload`,
      filePath,
      name: 'file',
      header: {
        Authorization: `Bearer ${uploadToken}`,
        token: StorageUtil.getString('token'),
      },
      success: (res) => {
        try {
          const data = JSON.parse(res.data)
          if (data.code === 0 && data.result) {
            resolve({
              fileUrl: data.result.fileUrl,
              fileName: data.result.fileUrl,
            })
          } else {
            reject(new Error(data.msg || 'upload failed'))
          }
        } catch (e) {
          reject(e)
        }
      },
      fail: reject,
    })
  })
}