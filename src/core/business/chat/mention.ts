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

import type { IChatMentionPayload, IChatMentionTarget, IMsg } from '@/types/ajax/chat'
import type { IGroupMember } from '@/types/ajax/group'

/** 群聊 @ 提及：与桌面端同一套数据契约（文本里是 @昵称 token，元数据是 atUserIds / atAll） */

export type MentionTagType = 'owner' | 'admin' | 'bot'

export interface IMentionCandidate {
  key: string
  name: string
  avatar: string
  tag: string
  tagType: MentionTagType
  atAll: boolean
  userId?: string
}

export interface IMentionRender {
  /** 昵称 -> 目标 ID（'__all__' 表示 @所有人） */
  targets: Map<string, string>
  selfId: string
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** 与消息渲染保持一致的 token 边界：@昵称 后必须是空白或文本结尾 */
export function hasMentionToken(text: string, name: string): boolean {
  if (!text || !name) return false
  return new RegExp(`@${escapeRegExp(name)}(?=\\s|$)`).test(text)
}

export function contentHasMention(
  text: string,
  targets?: Map<string, string> | null,
): boolean {
  if (!text || !targets || !targets.size) return false
  for (const name of targets.keys()) {
    if (hasMentionToken(text, name)) return true
  }
  return false
}

/** 群主(1) / 管理员(2) 才能 @所有人（服务端同样校验） */
export function canMentionAllMembers(members: IGroupMember[], selfId: string): boolean {
  const self = members.find(m => m.userId === selfId)
  return self?.role === 1 || self?.role === 2
}

function memberTag(member: IGroupMember): { tag: string; tagType: MentionTagType } {
  if (member.userType === 3) {
    return { tag: '数字伙伴', tagType: 'bot' }
  }
  if (member.role === 1) {
    return { tag: '群主', tagType: 'owner' }
  }
  if (member.role === 2) {
    return { tag: '管理员', tagType: 'admin' }
  }
  return { tag: '', tagType: 'admin' }
}

/** 候选顺序对齐桌面端：@所有人 -> 前缀命中 -> 角色 -> 昵称，最多 8 条 */
export function buildMentionCandidates(
  members: IGroupMember[],
  keyword: string,
  selfId: string,
  allowAll: boolean,
): IMentionCandidate[] {
  const normalized = keyword.trim().toLowerCase()
  const items: IMentionCandidate[] = []

  if (allowAll && (!normalized || '所有人全体成员all'.includes(normalized))) {
    items.push({
      key: '__all__',
      name: '所有人',
      avatar: '',
      tag: '全体成员',
      tagType: 'owner',
      atAll: true,
    })
  }

  const ranked = members
    .filter((member) => {
      if (member.status !== 1 || member.userId === selfId) return false
      if (!normalized) return true
      const name = (member.nickname || member.userId).toLowerCase()
      return name.includes(normalized) || member.userId.toLowerCase().includes(normalized)
    })
    .map((member) => {
      const name = member.nickname || member.userId
      return {
        member,
        name,
        startsWith: normalized ? name.toLowerCase().startsWith(normalized) : false,
      }
    })
    .sort((a, b) => {
      if (a.startsWith !== b.startsWith) return a.startsWith ? -1 : 1
      if (a.member.role !== b.member.role) return a.member.role - b.member.role
      return a.name.localeCompare(b.name, 'zh-CN')
    })
    .slice(0, 8)

  for (const { member, name } of ranked) {
    const { tag, tagType } = memberTag(member)
    items.push({
      key: member.userId,
      name,
      avatar: member.fileName || '',
      tag,
      tagType,
      atAll: false,
      userId: member.userId,
    })
  }
  return items
}

/**
 * 发送时把已选目标还原为 atUserIds / atAll：
 * 只信任文本里仍存在的 `@昵称` token（用户手动删掉后不再算提及，对标桌面端 chip 真相源）。
 */
export function extractMentionPayload(
  text: string,
  targets: IChatMentionTarget[],
): IChatMentionPayload | null {
  if (!text || !targets.length) return null
  const userIds = new Set<string>()
  let atAll = false
  for (const target of targets) {
    if (!hasMentionToken(text, target.name)) continue
    if (target.atAll) {
      atAll = true
    } else if (target.userId) {
      userIds.add(target.userId)
    }
  }
  if (!userIds.size && !atAll) return null
  const payload: IChatMentionPayload = {}
  if (userIds.size) payload.atUserIds = [...userIds]
  if (atAll) payload.atAll = true
  return payload
}

/** 消息展示用：只按消息自带的 atUserIds / atAll 反查昵称，不靠扫文本猜 */
export function buildMentionTargets(
  msg: Pick<IMsg, 'atUserIds' | 'atAll'> | null | undefined,
  members: IGroupMember[],
): Map<string, string> {
  const targets = new Map<string, string>()
  const ids = msg?.atUserIds || []
  if (ids.length && members.length) {
    const nickById = new Map(members.map(m => [m.userId, m.nickname || m.userId]))
    for (const id of ids) {
      const name = nickById.get(id)
      if (name) targets.set(name, id)
    }
  }
  if (msg?.atAll) {
    targets.set('所有人', '__all__')
  }
  return targets
}
