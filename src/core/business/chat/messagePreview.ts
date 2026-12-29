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

import { MessageType } from '@/types/store/message'

/** 从消息体提取用于回复条/列表的预览文案 */
export function getMsgBodyPreview(msg: Record<string, unknown> | null | undefined): string {
  if (!msg) return ''
  const type = Number(msg.type ?? 0)
  switch (type) {
    case MessageType.TEXT:
      return String((msg.textMsg as { content?: string })?.content ?? '')
    case MessageType.IMAGE:
      return '[图片]'
    case MessageType.VIDEO:
      return '[视频]'
    case MessageType.FILE: {
      const name = (msg.fileMsg as { fileName?: string })?.fileName
      return name ? `[文件] ${name}` : '[文件]'
    }
    case MessageType.VOICE: {
      const dur = (msg.voiceMsg as { duration?: number })?.duration
      return dur ? `[语音] ${dur}″` : '[语音]'
    }
    case MessageType.EMOJI:
      return '[表情]'
    case MessageType.NOTIFICATION:
      return '[系统消息]'
    case MessageType.WITHDRAW:
      return '[消息已撤回]'
    case MessageType.FORWARD:
      return '[聊天记录]'
    case MessageType.CARD:
      return '[名片]'
    case MessageType.AUDIO_FILE: {
      const name = (msg.audioFileMsg as { fileName?: string })?.fileName
      return name ? `[音频] ${name}` : '[音频]'
    }
    case MessageType.CALL:
      return '[通话]'
    case MessageType.MARKDOWN: {
      const t = (msg.markdownMsg as { title?: string; content?: string })?.title
      return t || (msg.markdownMsg as { content?: string })?.content?.slice(0, 32) || '[Markdown]'
    }
    case MessageType.LINK:
      return (msg.linkMsg as { title?: string })?.title || '[链接]'
    case MessageType.CLOUD_DOC:
      return (msg.cloudDocMsg as { title?: string })?.title || '[云文档]'
    case MessageType.REPLY: {
      const nested = msg.replyMsg as { replyMsg?: Record<string, unknown> } | undefined
      if (nested?.replyMsg) return getMsgBodyPreview(nested.replyMsg)
      return '[回复]'
    }
    case MessageType.LINK:
    case MessageType.CLOUD_DOC:
    default:
      return '[消息]'
  }
}