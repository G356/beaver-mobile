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
import { StorageUtil } from '@/utils/storage/storageUtil'
import type {
  IPhoneLoginReq,
  IPhoneLoginRes,
  IEmailPasswordLoginReq,
  IEmailPasswordLoginRes,
  IEmailRegisterReq,
  IEmailRegisterRes,
  IGetEmailCodeReq,
  IGetEmailCodeRes,
  ILogoutRes,
  IResetPasswordReq,
  IResetPasswordRes,
} from '@/types/ajax/auth'

const base = () => baseUrl

export const phoneLoginApi = (data: IPhoneLoginReq) =>
  request<IPhoneLoginRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/account/auth_public/v1/phone_login`,
  })

export const emailPasswordLoginApi = (data: IEmailPasswordLoginReq) =>
  request<IEmailPasswordLoginRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/account/auth_public/v1/email_password_login`,
  })

export const authenticationApi = () =>
  request<Record<string, never>>({
    method: 'GET',
    url: `${base()}/beaver/api/account/auth_public/v1/authentication`,
  })

export const getEmailCodeApi = (data: IGetEmailCodeReq) =>
  request<IGetEmailCodeRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/account/auth_public/v1/emailcode`,
  })

export const emailRegisterApi = (data: IEmailRegisterReq) =>
  request<IEmailRegisterRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/account/auth_public/v1/email_register`,
  })

export const logoutApi = () =>
  request<ILogoutRes>({
    method: 'POST',
    data: {},
    url: `${base()}/beaver/api/account/auth/v1/logout`,
  })

export const resetPasswordApi = (data: IResetPasswordReq) =>
  request<IResetPasswordRes>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/account/auth_public/v1/reset_password`,
  })

export interface IDeviceInfo {
  deviceId: string
  deviceType: string
  deviceOs: string
  deviceModel: string
  deviceOsVersion: string
  deviceName: string
  lastLoginTime: string
  isOnline: boolean
  lastLoginIp: string
}

export const getDevicesApi = () =>
  request<{ devices: IDeviceInfo[] }>({
    method: 'GET',
    url: `${base()}/beaver/api/account/auth/v1/devices`,
  })

export const kickDeviceApi = (data: { deviceId: string }) =>
  request<Record<string, never>>({
    method: 'POST',
    data,
    url: `${base()}/beaver/api/account/auth/v1/kick_device`,
  })

export const checkAuthOrRedirect = async () => {
  const token = StorageUtil.getString('token')
  if (!token) {
    return false
  }
  const res = await authenticationApi()
  return res.code === 0
}