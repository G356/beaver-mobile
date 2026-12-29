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

import { StorageUtil } from '@/utils/storage/storageUtil'
import type { IConversationItem, IChatMessageItem, IUserConversationSettingItem } from '@/types/api/chat'
import type { IDsSyncCursor, IDsModuleSyncStatus } from '@/types/api/datasync'
import type { IUserSyncItem } from '@/types/api/user'
import type { IFriendInfo } from '@/types/ajax/friend'
import { ChatType, isP2PChatType, parsePrivatePeerId } from '@/core/business/chat/conversation'
import { parseCircleIdFromConversation } from '@/core/business/circle/circle'
import type { IFriendSyncItem, IFriendVerifySyncItem } from '@/types/api/friend'
import type { IGroupJoinRequestSyncItem, IGroupMemberSyncItem } from '@/types/api/group'
import type { ICircleSyncItem } from '@/types/api/circle'
import type {
  INotificationEventItem,
  INotificationInboxItem,
  INotificationReadCursorItem,
} from '@/types/api/notification'
import type { IConversationInfoRes } from '@/types/ajax/chat'

function uid(): string {
  return StorageUtil.getString('userId')
}

function keyMeta(userId: string) {
  return `ds_meta_${userId}`
}
function keyConversations(userId: string) {
  return `ds_conversations_${userId}`
}
function keyUserConversations(userId: string) {
  return `ds_user_conversations_${userId}`
}
function keyUsers(userId: string) {
  return `ds_users_${userId}`
}
function keyFriends(userId: string) {
  return `ds_friends_${userId}`
}
function keyFriendRecords(userId: string) {
  return `ds_friend_records_${userId}`
}
function keyFriendVerifies(userId: string) {
  return `ds_friend_verifies_${userId}`
}
function keyGroups(userId: string) {
  return `ds_groups_${userId}`
}
function keyGroupMembers(userId: string) {
  return `ds_group_members_${userId}`
}
function keyGroupJoinRequests(userId: string) {
  return `ds_group_join_requests_${userId}`
}
function keyCircles(userId: string) {
  return `ds_circles_${userId}`
}
function keyNotificationInboxes(userId: string) {
  return `ds_notification_inboxes_${userId}`
}
function keyNotificationEvents(userId: string) {
  return `ds_notification_events_${userId}`
}
function keyNotificationReadCursors(userId: string) {
  return `ds_notification_read_cursors_${userId}`
}
function keyCursors(userId: string) {
  return `ds_cursors_${userId}`
}
function keySyncStatus(userId: string) {
  return `ds_sync_status_${userId}`
}
function keyMessages(userId: string, conversationId: string) {
  return `ds_messages_${userId}_${conversationId}`
}
function keyMessageMedias(userId: string) {
  return `ds_message_medias_${userId}`
}

/** 本地缓存归属账号标记：本地业务数据只允许属于当前登录账号；schema 变更时整批重建缓存 */
const ACCOUNT_CACHE_OWNER_KEY = 'account_cache_owner'
const ACCOUNT_CACHE_SCHEMA = 2

export class DsStore {
  static requireUserId(): string {
    const userId = uid()
    if (!userId) {
      throw new Error('userId empty')
    }
    return userId
  }

  static getCursors(): IDsSyncCursor[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<IDsSyncCursor[]>(keyCursors(userId)) || []
  }

  static getCursor(module: string): IDsSyncCursor | null {
    return this.getCursors().find(c => c.module === module) || null
  }

  static upsertCursor(module: string, version: number | null, updatedAt: number): void {
    const userId = this.requireUserId()
    const list = this.getCursors()
    const idx = list.findIndex(c => c.module === module)
    const row: IDsSyncCursor = {
      module,
      version: version ?? -1,
      updatedAt,
    }
    if (idx >= 0) {
      list[idx] = row
    } else {
      list.push(row)
    }
    StorageUtil.setJson(keyCursors(userId), list)
  }

  static getModuleSyncStatuses(): IDsModuleSyncStatus[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<IDsModuleSyncStatus[]>(keySyncStatus(userId)) || []
  }

  static getModuleVersions(module: string, conversationIds: string[]): IDsModuleSyncStatus[] {
    const set = new Set(conversationIds)
    return this.getModuleSyncStatuses().filter(
      s => s.module === module && set.has(s.conversationId),
    )
  }

  static getSyncStatus(module: string, conversationId: string): IDsModuleSyncStatus | null {
    return (
      this.getModuleSyncStatuses().find(
        s => s.module === module && s.conversationId === conversationId,
      ) || null
    )
  }

  static upsertSyncStatus(
    module: string,
    conversationId: string,
    patch: { version?: number; seq?: number },
  ): void {
    const userId = this.requireUserId()
    const list = this.getModuleSyncStatuses()
    const idx = list.findIndex(s => s.module === module && s.conversationId === conversationId)
    const row: IDsModuleSyncStatus = {
      module,
      conversationId,
      version: patch.version ?? list[idx]?.version,
      seq: patch.seq ?? list[idx]?.seq,
    }
    if (idx >= 0) {
      list[idx] = row
    } else {
      list.push(row)
    }
    StorageUtil.setJson(keySyncStatus(userId), list)
  }

  static getConversations(): IConversationItem[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<IConversationItem[]>(keyConversations(userId)) || []
  }

  static saveConversations(items: IConversationItem[]): void {
    const userId = this.requireUserId()
    const map = new Map(this.getConversations().map(c => [c.conversationId, c]))
    for (const item of items) {
      map.set(item.conversationId, item)
    }
    StorageUtil.setJson(keyConversations(userId), Array.from(map.values()))
  }

  static getUserConversations(): IUserConversationSettingItem[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<IUserConversationSettingItem[]>(keyUserConversations(userId)) || []
  }

  static saveUserConversations(items: IUserConversationSettingItem[]): void {
    const userId = this.requireUserId()
    const map = new Map(this.getUserConversations().map(c => [c.conversationId, c]))
    for (const item of items) {
      map.set(item.conversationId, item)
    }
    StorageUtil.setJson(keyUserConversations(userId), Array.from(map.values()))
  }

  static getUsers(): IUserSyncItem[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<IUserSyncItem[]>(keyUsers(userId)) || []
  }

  static saveUsers(items: IUserSyncItem[]): void {
    const userId = this.requireUserId()
    const map = new Map(this.getUsers().map(u => [u.userId, u]))
    for (const item of items) {
      map.set(item.userId, item)
    }
    StorageUtil.setJson(keyUsers(userId), Array.from(map.values()))
  }

  static getUser(userId: string): IUserSyncItem | null {
    return this.getUsers().find(u => u.userId === userId) || null
  }

  static getFriends(): IFriendInfo[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<IFriendInfo[]>(keyFriends(userId)) || []
  }

  static saveFriends(items: IFriendInfo[]): void {
    const userId = this.requireUserId()
    const map = new Map(this.getFriends().map(f => [f.userId, f]))
    for (const item of items) {
      map.set(item.userId, item)
    }
    StorageUtil.setJson(keyFriends(userId), Array.from(map.values()))
  }

  static getFriendRecords(): IFriendSyncItem[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<IFriendSyncItem[]>(keyFriendRecords(userId)) || []
  }

  static saveFriendRecords(items: IFriendSyncItem[]): void {
    const userId = this.requireUserId()
    const map = new Map(this.getFriendRecords().map(f => [f.friendId, f]))
    for (const item of items) {
      map.set(item.friendId, item)
    }
    StorageUtil.setJson(keyFriendRecords(userId), Array.from(map.values()))
  }

  static getFriendVerifies(): IFriendVerifySyncItem[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<IFriendVerifySyncItem[]>(keyFriendVerifies(userId)) || []
  }

  static saveFriendVerifies(items: IFriendVerifySyncItem[]): void {
    const userId = this.requireUserId()
    const map = new Map(this.getFriendVerifies().map(f => [f.verifyId, f]))
    for (const item of items) {
      map.set(item.verifyId, item)
    }
    StorageUtil.setJson(keyFriendVerifies(userId), Array.from(map.values()))
  }

  static getGroups(): Record<string, unknown>[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<Record<string, unknown>[]>(keyGroups(userId)) || []
  }

  static saveGroups(items: Record<string, unknown>[]): void {
    const userId = this.requireUserId()
    const map = new Map(this.getGroups().map(g => [String(g.groupId), g]))
    for (const item of items) {
      map.set(String(item.groupId), item)
    }
    StorageUtil.setJson(keyGroups(userId), Array.from(map.values()))
  }

  static removeGroupById(groupId: string): void {
    const userId = this.requireUserId()
    const next = this.getGroups().filter(g => String(g.groupId) !== groupId)
    StorageUtil.setJson(keyGroups(userId), next)
  }

  static getCircles(): ICircleSyncItem[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<ICircleSyncItem[]>(keyCircles(userId)) || []
  }

  static saveCircles(items: ICircleSyncItem[]): void {
    if (!items.length) {
      return
    }
    const userId = this.requireUserId()
    const map = new Map(this.getCircles().map(c => [c.circleId, c]))
    for (const item of items) {
      const prev = map.get(item.circleId)
      map.set(item.circleId, {
        ...prev,
        ...item,
        version: Math.max(prev?.version ?? 0, item.version ?? 0),
      })
    }
    StorageUtil.setJson(keyCircles(userId), Array.from(map.values()))
  }

  static removeCircleById(circleId: string): void {
    const userId = this.requireUserId()
    const next = this.getCircles().filter(c => c.circleId !== circleId)
    StorageUtil.setJson(keyCircles(userId), next)
  }

  static getGroupMemberRecords(): IGroupMemberSyncItem[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<IGroupMemberSyncItem[]>(keyGroupMembers(userId)) || []
  }

  static mergeGroupMembers(incoming: IGroupMemberSyncItem[]): void {
    if (!incoming.length) {
      return
    }
    const userId = this.requireUserId()
    const map = new Map(
      this.getGroupMemberRecords().map(m => [`${m.groupId}:${m.userId}`, m]),
    )
    for (const item of incoming) {
      map.set(`${item.groupId}:${item.userId}`, item)
    }
    StorageUtil.setJson(keyGroupMembers(userId), Array.from(map.values()))
  }

  static getGroupMembersByGroupId(groupId: string): IGroupMemberSyncItem[] {
    return this.getGroupMemberRecords().filter(
      m => m.groupId === groupId && m.status === 1,
    )
  }

  static getGroupJoinRequestRecords(): IGroupJoinRequestSyncItem[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<IGroupJoinRequestSyncItem[]>(keyGroupJoinRequests(userId)) || []
  }

  static mergeGroupJoinRequests(incoming: IGroupJoinRequestSyncItem[]): void {
    if (!incoming.length) {
      return
    }
    const userId = this.requireUserId()
    const map = new Map(
      this.getGroupJoinRequestRecords().map(r => [String(r.id || r.requestId), r]),
    )
    for (const item of incoming) {
      map.set(String(item.id || item.requestId), item)
    }
    StorageUtil.setJson(keyGroupJoinRequests(userId), Array.from(map.values()))
  }

  static getNotificationEvents(): INotificationEventItem[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<INotificationEventItem[]>(keyNotificationEvents(userId)) || []
  }

  static saveNotificationEvents(items: INotificationEventItem[]): void {
    const userId = this.requireUserId()
    const map = new Map(this.getNotificationEvents().map(e => [e.eventId, e]))
    for (const item of items) {
      map.set(item.eventId, item)
    }
    StorageUtil.setJson(keyNotificationEvents(userId), Array.from(map.values()))
  }

  static getNotificationInboxes(): INotificationInboxItem[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<INotificationInboxItem[]>(keyNotificationInboxes(userId)) || []
  }

  static saveNotificationInboxes(items: INotificationInboxItem[]): void {
    const userId = this.requireUserId()
    const map = new Map(this.getNotificationInboxes().map(i => [i.eventId, i]))
    for (const item of items) {
      map.set(item.eventId, item)
    }
    StorageUtil.setJson(keyNotificationInboxes(userId), Array.from(map.values()))
  }

  static patchNotificationInbox(eventId: string, patch: Partial<INotificationInboxItem>): void {
    const list = this.getNotificationInboxes()
    const idx = list.findIndex(i => i.eventId === eventId)
    if (idx === -1) return
    list[idx] = { ...list[idx], ...patch }
    const userId = this.requireUserId()
    StorageUtil.setJson(keyNotificationInboxes(userId), list)
  }

  static getNotificationReadCursors(): INotificationReadCursorItem[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<INotificationReadCursorItem[]>(keyNotificationReadCursors(userId)) || []
  }

  static upsertNotificationReadCursors(items: INotificationReadCursorItem[]): void {
    if (!items.length) return
    const userId = this.requireUserId()
    const map = new Map(this.getNotificationReadCursors().map(c => [c.category, c]))
    for (const item of items) {
      map.set(item.category, item)
    }
    StorageUtil.setJson(keyNotificationReadCursors(userId), Array.from(map.values()))
  }

  static getPendingJoinRequestsByGroupId(groupId: string): IGroupJoinRequestSyncItem[] {
    return this.getGroupJoinRequestRecords().filter(
      r => r.groupId === groupId && r.status === 0,
    )
  }

  static getMessages(conversationId: string): IChatMessageItem[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<IChatMessageItem[]>(keyMessages(userId, conversationId)) || []
  }

  static mergeMessages(conversationId: string, incoming: IChatMessageItem[]): void {
    if (!incoming.length) {
      return
    }
    const userId = this.requireUserId()
    const map = new Map(this.getMessages(conversationId).map(m => [m.messageId, m]))
    for (const msg of incoming) {
      const prev = map.get(msg.messageId)
      const merged =
        prev?.messageStatus && !msg.messageStatus
          ? { ...msg, messageStatus: prev.messageStatus }
          : msg
      map.set(msg.messageId, merged)
    }
    const list = Array.from(map.values()).sort((a, b) => a.seq - b.seq)
    StorageUtil.setJson(keyMessages(userId, conversationId), list)
  }

  static removeMessages(conversationId: string, messageIds: string[]): void {
    if (!messageIds.length) return
    const userId = this.requireUserId()
    const drop = new Set(messageIds)
    const list = this.getMessages(conversationId).filter(m => !drop.has(m.messageId))
    StorageUtil.setJson(keyMessages(userId, conversationId), list)
  }

  static clearAllMessages(conversationId: string): void {
    const userId = this.requireUserId()
    StorageUtil.setJson(keyMessages(userId, conversationId), [])
    const convs = this.getConversations().map(c =>
      c.conversationId === conversationId ? { ...c, lastMessage: '' } : c,
    )
    StorageUtil.setJson(keyConversations(userId), convs)
  }

  static deleteConversationLocal(conversationId: string): void {
    const userId = this.requireUserId()
    const convs = this.getConversations().filter(c => c.conversationId !== conversationId)
    StorageUtil.setJson(keyConversations(userId), convs)
    const ucs = this.getUserConversations().filter(u => u.conversationId !== conversationId)
    StorageUtil.setJson(keyUserConversations(userId), ucs)
    try {
      uni.removeStorageSync(keyMessages(userId, conversationId))
    } catch {
      // ignore
    }
  }

  static patchUserConversation(
    conversationId: string,
    patch: Partial<IUserConversationSettingItem>,
  ): void {
    const list = this.getUserConversations()
    const idx = list.findIndex(u => u.conversationId === conversationId)
    if (idx < 0) return
    list[idx] = { ...list[idx], ...patch }
    this.saveUserConversations([list[idx]])
  }

  /** 本地标记为撤回（type=10），对标 WS MESSAGE_RECALL */
  static getMessageMediaIds(): string[] {
    const userId = this.requireUserId()
    return StorageUtil.getJson<string[]>(keyMessageMedias(userId)) || []
  }

  static addMessageMediaIds(messageIds: string[]): void {
    if (!messageIds.length) return
    const userId = this.requireUserId()
    const set = new Set(this.getMessageMediaIds())
    messageIds.forEach(id => {
      if (id) set.add(id)
    })
    StorageUtil.setJson(keyMessageMedias(userId), Array.from(set))
  }

  static applyWithdraw(conversationId: string, messageId: string): void {
    const userId = this.requireUserId()
    const list = this.getMessages(conversationId)
    const idx = list.findIndex(m => m.messageId === messageId)
    if (idx < 0) return
    const item = list[idx]
    list[idx] = {
      ...item,
      msgType: 10,
      msgPreview: '[消息已撤回]',
      msg: JSON.stringify({ type: 10 }),
    }
    StorageUtil.setJson(keyMessages(userId, conversationId), list)
  }

  static buildConversationListForUi(): IConversationInfoRes[] {
    const conversations = this.getConversations()
    const userConvs = this.getUserConversations()
    const ucMap = new Map(userConvs.map(u => [u.conversationId, u]))
    const selfId = this.requireUserId()

    const rows: IConversationInfoRes[] = []
    for (const c of conversations) {
      const uc = ucMap.get(c.conversationId)
      if (uc?.isHidden) {
        continue
      }
      let nickname = c.title || ''
      let fileName = c.avatar || ''
      if (isP2PChatType(c.conversationType)) {
        const peerId = parsePrivatePeerId(c.conversationId, selfId)
        const friend =
          this.getFriends().find(f => f.conversationId === c.conversationId)
          || (peerId
            ? this.getFriends().find(f => f.userId === peerId)
            : undefined)
        if (friend) {
          nickname = friend.notice || friend.nickname || nickname
          fileName = friend.fileName || fileName
        } else if (peerId) {
          const peer = this.getUsers().find(u => u.userId === peerId)
          if (peer) {
            nickname = peer.nickName || nickname
            fileName = peer.avatar || fileName
          }
        }
      } else if (c.conversationType === ChatType.CIRCLE) {
        const circleId = parseCircleIdFromConversation(c.conversationId)
        const circle = circleId
          ? this.getCircles().find(x => x.circleId === circleId)
          : undefined
        nickname = circle?.name || nickname || '圈子'
        fileName = circle?.avatar || fileName
      } else {
        const groupId = c.conversationId.startsWith('group_')
          ? c.conversationId.slice('group_'.length)
          : c.conversationId
        const group = this.getGroups().find(
          g => String(g.groupId) === groupId,
        ) as { title?: string; avatar?: string } | undefined
        if (group) {
          nickname = group.title || nickname
          fileName = group.avatar || fileName
        }
      }
      const unreadCount = Math.max(0, (c.maxSeq || 0) - (uc?.userReadSeq || 0))
      rows.push({
        conversationId: c.conversationId,
        chatType: c.conversationType,
        nickname,
        fileName,
        msg_preview: c.lastMessage || '',
        update_at: new Date((c.updatedAt || 0) * 1000).toISOString(),
        is_top: !!(uc?.isPinned),
        unreadCount,
      })
    }
    rows.sort((a, b) => {
      if (a.is_top !== b.is_top) {
        return b.is_top ? 1 : -1
      }
      return new Date(b.update_at).getTime() - new Date(a.update_at).getTime()
    })
    return rows
  }

  static runCleanup(): void {
    const userId = this.requireUserId()
    try {
      const meta = StorageUtil.getJson<{ lastCleanupAt?: number }>(keyMeta(userId)) || {}
      meta.lastCleanupAt = Date.now()
      StorageUtil.setJson(keyMeta(userId), meta)
    } catch {
      // ignore
    }
  }

  static clearUserData(): void {
    const userId = uid()
    if (!userId) {
      return
    }
    this.removeAccountKeys(
      key => key.endsWith(`_${userId}`) || key.includes(`_${userId}_`),
    )
  }

  /**
   * 账号缓存归属校验：本地缓存只允许属于当前登录账号。
   * 归属标记缺失（旧版本数据 / 首次登录）或与当前账号不一致时清空全部账号数据再重新绑定。
   */
  static ensureAccountCache(userId: string): void {
    if (!userId) {
      return
    }
    const expected = `${userId}:${ACCOUNT_CACHE_SCHEMA}`
    if (StorageUtil.getString(ACCOUNT_CACHE_OWNER_KEY) === expected) {
      return
    }
    this.clearAllUserData()
    StorageUtil.setString(ACCOUNT_CACHE_OWNER_KEY, expected)
  }

  /** 清空所有账号的本地业务数据（保留凭证、设备标识、主题等设备级数据） */
  static clearAllUserData(): void {
    this.removeAccountKeys(() => true)
  }

  private static removeAccountKeys(match: (key: string) => boolean): void {
    try {
      const info = uni.getStorageInfoSync()
      for (const key of info.keys) {
        if ((key.startsWith('ds_') || key.startsWith('chat_draft_')) && match(key)) {
          uni.removeStorageSync(key)
        }
      }
    } catch {
      // ignore
    }
  }
}