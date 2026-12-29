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

import { datasyncGetSyncMessageMediasApi } from '@/api/datasync'
import { datasyncService } from '@/core/database/services/datasync/datasync'
import { chatMessageMediaService } from '@/core/database/services/chat/messageMedia'
import { useMessageMediaStore } from '@/pinia/messageMedia/messageMedia'

const MODULE = 'chat_message_medias'

export const messageMediaSync = {
  async checkAndSync(): Promise<void> {
    const localCursor = datasyncService.get(MODULE)
    const since = localCursor?.updatedAt ?? 0
    const res = await datasyncGetSyncMessageMediasApi({ since })
    if (res.code !== 0 || !res.result) {
      return
    }
    const ids = res.result.messageIds || []
    if (ids.length) {
      chatMessageMediaService.addMessageIds(ids)
      useMessageMediaStore().merge(ids)
    }
    datasyncService.upsert(MODULE, -1, res.result.serverTimestamp)
  },
}