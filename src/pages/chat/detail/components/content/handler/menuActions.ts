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

import copyIcon from '@/static/img/chat/copy.svg'
import previewIcon from '@/static/img/chat/preview.svg'
import saveIcon from '@/static/img/chat/save.svg'
import emojiIcon from '@/static/img/chat/add-emoji.svg'
import forwardIcon from '@/static/img/chat/forward.svg'
import replyIcon from '@/static/img/chat/reply.svg'
import deleteIcon from '@/static/img/chat/delete.svg'
import optionIcon from '@/static/img/chat/option.svg'
import type { MessageMenuAction } from './types'

export const MenuActions = {
  copy: { id: 'copy', label: '复制', icon: copyIcon },
  preview: { id: 'preview', label: '预览', icon: previewIcon },
  save: { id: 'save', label: '保存', icon: saveIcon },
  saveToEmoji: { id: 'saveToEmoji', label: '存到表情', icon: emojiIcon },
  forward: { id: 'forward', label: '转发', icon: forwardIcon },
  reply: { id: 'reply', label: '回复', icon: replyIcon },
  multiSelect: { id: 'multiSelect', label: '多选', icon: optionIcon },
  recall: { id: 'recall', label: '撤回', icon: replyIcon },
  delete: {
    id: 'delete',
    label: '删除',
    icon: deleteIcon,
    color: '#FF3B30',
    isDestructive: true,
  },
  favorite: { id: 'favorite', label: '收藏', icon: emojiIcon },
} satisfies Record<string, MessageMenuAction>