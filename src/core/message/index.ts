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

import { MessageType } from '@/types/store/message';
import type { IMessage } from '@/types/ajax/chat';
import type { IWsMessage } from '@/types/ws/command';
import { WsCommand } from '@/types/ws/command';
import wsManager from '@/ws-manager/ws';
import { ChatSender } from './senders/chatSender';
import { ChatReceiver } from './receivers/chat/chatReceiver';
import { FriendReceiver } from './receivers/friend/friendReceiver';
import { GroupReceiver } from './receivers/group/groupReceiver';
import { UserReceiver } from './receivers/user/userReceiver';
import { SystemNotificationReceiver } from './receivers/notification/systemNotificationReceiver';
import { CallReceiver } from './receivers/call/callReceiver';
import { syncManager } from '@/core/datasync/manager';
import { useAppStore } from '@/pinia/app/app';
import { wsStatus } from '@/core/ws/wsStatus';

/**
 * 消息管理器 - 对标 Flutter MessageManager（同步优先、按序派发；不加载 Pinia）
 */
class MessageManager {
  private chatSender = new ChatSender();
  private chatReceiver = new ChatReceiver();
  private friendReceiver = new FriendReceiver();
  private groupReceiver = new GroupReceiver();
  private userReceiver = new UserReceiver();
  private systemNotificationReceiver = new SystemNotificationReceiver();
  private callReceiver = new CallReceiver();
  private pendingMessages = new Map<string, IMessage>();
  private wsMessageQueue: IWsMessage[] = [];
  private isDataSyncing = false;
  private isQueueDraining = false;

  public onMessageSent: ((messageId: string, message: IMessage) => void) | null = null;
  public onMessageReceived: ((message: IMessage) => void) | null = null;

  constructor() {
    wsManager.setEventCallbacks({
      onConnecting: () => this.onWsConnecting(),
      onMessage: this.handleWsMessage.bind(this),
      onConnect: () => {
        void this.onWsConnect();
      },
      onDisconnect: this.onWsDisconnect.bind(this),
      onError: this.onWsError.bind(this),
    });
  }

  async onWsConnect() {
    wsStatus.setSyncing();
    this.isDataSyncing = true;
    try {
      const isBackground = useAppStore().isInitComplete;
      await syncManager.autoSync({ isBackground });
    } catch (e) {
      console.error('WS 建连后数据同步失败:', e);
    } finally {
      this.isDataSyncing = false;
      wsStatus.setConnected();
      this.startDrainQueue();
    }
  }

  onWsConnecting() {
    wsStatus.setConnecting();
  }

  onWsDisconnect() {
    wsStatus.setDisconnected();
  }

  onWsError(error: unknown) {
    console.error('WebSocket 错误:', error);
    wsStatus.setDisconnected();
  }

  private handleWsMessage(wsMessage: IWsMessage) {
    this.wsMessageQueue.push(wsMessage);
    if (this.isDataSyncing) {
      return;
    }
    this.startDrainQueue();
  }

  private startDrainQueue() {
    if (this.isQueueDraining) {
      return;
    }
    this.isQueueDraining = true;
    void this.drainQueue();
  }

  private async drainQueue() {
    try {
      while (!this.isDataSyncing && this.wsMessageQueue.length > 0) {
        const wsMessage = this.wsMessageQueue.shift()!;
        try {
          this.dispatchWsMessage(wsMessage);
        } catch (e) {
          console.error('WS 消息派发失败:', e);
        }
      }
    } finally {
      this.isQueueDraining = false;
      if (!this.isDataSyncing && this.wsMessageQueue.length > 0) {
        this.startDrainQueue();
      }
    }
  }

  private dispatchWsMessage(wsMessage: IWsMessage) {
    switch (wsMessage.command) {
      case WsCommand.CHAT_MESSAGE:
        this.chatReceiver.handleChatMessage(
          wsMessage,
          this.onMessageReceived,
          this.pendingMessages,
        );
        break;
      case WsCommand.FRIEND_OPERATION:
        this.friendReceiver.handleFriendOperation(wsMessage);
        break;
      case WsCommand.GROUP_OPERATION:
        this.groupReceiver.handleGroupOperation(wsMessage);
        break;
      case WsCommand.USER_PROFILE:
        this.userReceiver.handleUserProfile(wsMessage);
        break;
      case WsCommand.SYSTEM_NOTIFICATION:
        this.systemNotificationReceiver.handleSystemNotification(wsMessage);
        break;
      case WsCommand.CALL:
        this.callReceiver.handleCallMessage(wsMessage.content);
        break;
      case WsCommand.HEARTBEAT:
        break;
      default:
        console.warn('未处理的消息类型:', wsMessage.command);
    }
  }

  async sendMessage(conversationId: string, content: unknown, type: MessageType): Promise<string> {
    return this.chatSender.sendMessage(conversationId, content, type, this.pendingMessages);
  }

  async resendMessage(messageId: string): Promise<void> {
    return this.chatSender.resendMessage(messageId, this.pendingMessages);
  }

  cleanup() {
    this.pendingMessages.clear();
    this.wsMessageQueue.length = 0;
    this.isDataSyncing = false;
    this.isQueueDraining = false;
  }
}

let messageManagerInstance: MessageManager | null = null;

export const messageManager = {
  getInstance(): MessageManager {
    if (!messageManagerInstance) {
      messageManagerInstance = new MessageManager();
    }
    return messageManagerInstance;
  },
};