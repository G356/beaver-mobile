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

import { emojiMap } from '@/utils/emoji'

/** 将文本中的 [表情] 转为 rich-text 可用的 HTML（对标 Flutter TextMessage） */
export function buildEmojiRichHtml(content: string): string {
  if (!content) return ''
  let html = content
  const matches = content.match(/\[[^\]]+\]/g)
  if (!matches) return html
  for (const match of matches) {
    const url = emojiMap(match)
    if (url) {
      const imgTag = `<img src="${url}" style="width:1.8em;height:1.8em;display:inline-block;vertical-align:middle;margin:0 2px;"></img>`
      html = html.replace(match, imgTag)
    }
  }
  return html
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** 轻量 Markdown → rich-text HTML（标题/粗体/链接/换行） */
export function buildMarkdownRichHtml(content: string): string {
  if (!content) return ''
  let html = escapeHtml(content)
  html = html.replace(/^### (.+)$/gm, '<div style="font-size:1.05em;font-weight:600;margin:6px 0 4px;">$1</div>')
  html = html.replace(/^## (.+)$/gm, '<div style="font-size:1.1em;font-weight:600;margin:8px 0 4px;">$1</div>')
  html = html.replace(/^# (.+)$/gm, '<div style="font-size:1.15em;font-weight:600;margin:8px 0 6px;">$1</div>')
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  html = html.replace(/`([^`]+)`/g, '<code style="background:rgba(0,0,0,0.06);padding:0 4px;border-radius:4px;">$1</code>')
  html = html.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" style="color:#ff7d45;">$1</a>',
  )
  html = html.replace(
    /(https?:\/\/[^\s<]+)/g,
    '<a href="$1" style="color:#ff7d45;">$1</a>',
  )
  html = html.replace(/\n/g, '<br/>')
  return html
}