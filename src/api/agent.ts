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

import { request } from '@/utils/request/request'
import { getBaseUrl } from '@/common/config/env'
import type {
  IListAgentConversationsRes,
  IListAgentMessagesRes,
  ISendAgentMessageReq,
  ISendAgentMessageRes,
} from '@/types/api/agent'

const ai = (path: string) => `${getBaseUrl()}/beaver-ai/api/agent/${path}`

export const listAgentConversationsApi = () =>
  request<IListAgentConversationsRes>({
    method: 'POST',
    data: { since: 0, limit: 100 },
    url: ai('sync/v1/list_conversations'),
  })

export const listAgentMessagesApi = (topicId: string) =>
  request<IListAgentMessagesRes>({
    method: 'POST',
    data: { topicId, limit: 100 },
    url: ai('message/v1/list_messages'),
  })

export const sendAgentMessageApi = (data: ISendAgentMessageReq) =>
  request<ISendAgentMessageRes>({
    method: 'POST',
    data: {
      module: 'workspace',
      parts: data.parts,
      ...data,
    },
    url: ai('message/v1/send_message'),
  })