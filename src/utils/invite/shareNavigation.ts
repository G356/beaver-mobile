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

import { parseInviteCode } from '@/utils/invite/invite'
import { showToast } from '@/component/ui/toast/index'

export interface IEntityShareArgs {
  cardType: number
  id: string
  name: string
  inviteUrl: string
  avatar?: string
}

export function openEntityShare(args: IEntityShareArgs) {
  const link = args.inviteUrl.trim()
  const code = parseInviteCode(link) || ''
  if ((args.cardType === 2 || args.cardType === 3) && (!link || !code)) {
    showToast('暂无可用邀请链接', 2000, 'none')
    return
  }
  const q = [
    `cardType=${args.cardType}`,
    `id=${encodeURIComponent(args.id)}`,
    `name=${encodeURIComponent(args.name)}`,
    `inviteUrl=${encodeURIComponent(link)}`,
    args.avatar ? `avatar=${encodeURIComponent(args.avatar)}` : '',
  ]
    .filter(Boolean)
    .join('&')
  uni.navigateTo({ url: `/pages/common/share/share?${q}` })
}

export function openGroupShare(opts: {
  groupId: string
  groupName: string
  inviteUrl: string
  avatar?: string
}) {
  openEntityShare({
    cardType: 2,
    id: opts.groupId,
    name: opts.groupName,
    inviteUrl: opts.inviteUrl,
    avatar: opts.avatar,
  })
}

export function openCircleShare(opts: {
  circleId: string
  circleName: string
  inviteUrl: string
  avatar?: string
}) {
  openEntityShare({
    cardType: 3,
    id: opts.circleId,
    name: opts.circleName,
    inviteUrl: opts.inviteUrl,
    avatar: opts.avatar,
  })
}