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

import type { IWsMessage } from '@/types/ws/command';
import { WsType } from '@/types/ws/command';
import { userSyncApi } from '@/api/user';
import { userService } from '@/core/database/services/user/user';
import { useUserStore } from '@/pinia/user/user';
import { useFriendStore } from '@/pinia/friend/friend';
import { StorageUtil } from '@/utils/storage/storageUtil';

/**
 * @description: 用户信息接收器
 */
export class UserReceiver {
  /**
   * @description: 处理用户信息更新
   * @param {IWsMessage} wsMessage - WebSocket 消息
   */
  handleUserProfile(wsMessage: IWsMessage) {
    const { data } = wsMessage.content;

    switch (data.type) {
      case WsType.USER_RECEIVE:
        void this.handleUserReceive(data.body);
        break;
      default:
        console.warn('未处理的用户信息类型:', data.type);
    }
  }

  /**
   * @description: 处理用户资料变更通知（服务端 body: { table: 'users', version, targetId }）
   * @param {any} body - 通知体
   */
  private async handleUserReceive(body: any) {
    const table = body?.table;
    const targetId = body?.targetId;
    const version = body?.version;
    if (table !== 'users' || typeof targetId !== 'string' || typeof version !== 'number') {
      return;
    }
    try {
      const res = await userSyncApi({ userVersions: [{ userId: targetId, version }] });
      if (res.code !== 0 || !res.result?.users?.length) {
        return;
      }
      userService.save(res.result.users);
      if (targetId === StorageUtil.getString('userId')) {
        useUserStore().initFromLocal();
      } else {
        useFriendStore().loadFromLocal();
      }
    } catch (error) {
      console.error('同步用户资料失败:', error);
    }
  }
}
