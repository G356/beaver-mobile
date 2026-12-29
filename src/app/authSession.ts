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

import { authenticationApi } from '@/api/auth'

let authTimer: ReturnType<typeof setInterval> | null = null

/** 单次会话校验（冷启动 / 登录后） */
export async function verifySessionOnce(): Promise<void> {
  const res = await authenticationApi()
  if (res.code !== 0) {
    const { useAppStore } = await import('@/pinia/app/app')
    await useAppStore().logout()
    uni.reLaunch({ url: '/pages/auth/login/login' })
    throw new Error(res.msg || 'authentication failed')
  }
}

export function startAuthPolling(): void {
  stopAuthPolling()
  authTimer = setInterval(() => {
    void verifySessionOnce().catch(() => {})
  }, 10_000)
}

export function stopAuthPolling(): void {
  if (authTimer) {
    clearInterval(authTimer)
    authTimer = null
  }
}