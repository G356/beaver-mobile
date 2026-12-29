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

export type InviteKind = 'circle' | 'group'

export interface IInviteRef {
  kind: InviteKind
  code: string
}

export function parseInviteRef(raw: string): IInviteRef | null {
  const value = raw.trim()
  if (!value) return null

  try {
    const uri = new URL(value)
    if (uri.protocol === 'beaver:' && uri.hostname === 'invite') {
      const parts = uri.pathname.split('/').filter(Boolean)
      if (parts.length >= 2) {
        if (parts[0] === 'circle' && parts[1]) {
          return { kind: 'circle', code: parts[1] }
        }
        if (parts[0] === 'group' && parts[1]) {
          return { kind: 'group', code: parts[1] }
        }
      }
    }
    const code = uri.searchParams.get('code')
    if (code) {
      const path = uri.pathname.toLowerCase()
      if (path.includes('/circle/') && path.includes('invite_code')) {
        return { kind: 'circle', code }
      }
      if (path.includes('/group/') && path.includes('invite_code')) {
        return { kind: 'group', code }
      }
      if (path.includes('invite_code')) {
        if (path.includes('circle')) return { kind: 'circle', code }
        if (path.includes('group')) return { kind: 'group', code }
      }
    }
  } catch {
    // not absolute URL
  }

  const circle = value.match(
    /\/beaver-social\/api\/social\/circle\/v1\/invite_code\?[^#]*code=([^&#]+)/i,
  )
  if (circle?.[1]) {
    return { kind: 'circle', code: decodeURIComponent(circle[1]) }
  }

  const group = value.match(
    /\/beaver\/api\/relation\/group\/v1\/invite_code\?[^#]*code=([^&#]+)/i,
  )
  if (group?.[1]) {
    return { kind: 'group', code: decodeURIComponent(group[1]) }
  }

  return null
}

export function parseInviteCode(raw: string): string | null {
  return parseInviteRef(raw)?.code ?? null
}

export function isCircleInviteUrl(raw: string): boolean {
  return parseInviteRef(raw)?.kind === 'circle'
}

export function isGroupInviteUrl(raw: string): boolean {
  return parseInviteRef(raw)?.kind === 'group'
}

export function parseGroupIdFromShare(raw: string): string | null {
  const value = raw.trim()
  if (!value) return null
  try {
    const uri = new URL(value)
    if (uri.protocol === 'beaver:' && uri.hostname === 'share') {
      const parts = uri.pathname.split('/').filter(Boolean)
      if (parts[0] === 'group' && parts[1]) return parts[1]
    }
    const segs = uri.pathname.split('/').filter(Boolean)
    const shareIndex = segs.indexOf('share')
    if (shareIndex >= 0 && segs[shareIndex + 1] === 'group' && segs[shareIndex + 2]) {
      return segs[shareIndex + 2]
    }
  } catch {
    // ignore
  }
  const match = value.match(/\/share\/group\/([^/?#]+)/)
  return match?.[1] ?? null
}

export function parseCircleIdFromShare(raw: string): string | null {
  const value = raw.trim()
  if (!value) return null
  try {
    const uri = new URL(value)
    if (uri.protocol === 'beaver:' && uri.hostname === 'share') {
      const parts = uri.pathname.split('/').filter(Boolean)
      if (parts[0] === 'circle' && parts[1]) return parts[1]
    }
    const segs = uri.pathname.split('/').filter(Boolean)
    const shareIndex = segs.indexOf('share')
    if (shareIndex >= 0 && segs[shareIndex + 1] === 'circle' && segs[shareIndex + 2]) {
      return segs[shareIndex + 2]
    }
  } catch {
    // ignore
  }
  const match = value.match(/\/share\/circle\/([^/?#]+)/)
  return match?.[1] ?? null
}