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

import { useTabBarStore } from '@/pinia/tabBar/tabBar'

const routeIndex: Record<string, number> = {
  'pages/chat/list/list': 0,
  'pages/contact/list/list': 1,
  'pages/ai/home/ai': 2,
  'pages/workbench/home/workbench': 3,
  'pages/user/mine/mine': 4,
}

export function syncCustomTabBarSelected() {
  try {
    const pages = getCurrentPages()
    const current = pages[pages.length - 1]
    const route = current?.route || ''
    const idx = routeIndex[route]
    if (idx !== undefined) {
      useTabBarStore().setSelected(idx)
    }
    // #ifdef MP-WEIXIN
    const vm = current as { getTabBar?: () => { setSelected: (n: number) => void } }
    if (typeof vm?.getTabBar === 'function' && idx !== undefined) {
      vm.getTabBar().setSelected(idx)
    }
    // #endif
  } catch {
    // ignore
  }
}