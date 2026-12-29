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

import { marked } from 'marked'
import { emojiMap } from '@/utils/emoji/emoji'
import { contentHasMention } from '@/core/business/chat/mention'
import type { IMentionRender } from '@/core/business/chat/mention'

const EMOJI_TOKEN = /\[[^\]]+\]/g
const URL_IN_TEXT = /(https?:\/\/[^\s<]+|beaver:\/\/[^\s<]+)/i

marked.setOptions({
  breaks: true,
  gfm: true,
})

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * 在原始文本上按精确的 `@昵称` token 替换为高亮 span，非提及部分保持转义输出。
 * token 后必须是空白或文本结尾（与发送端/桌面端一致）。
 */
function renderMentionsHtml(content: string, mention: IMentionRender, isSelf: boolean): string {
  const names = [...mention.targets.keys()].sort((a, b) => b.length - a.length)
  if (!names.length) return escapeHtml(content)
  const pattern = new RegExp(`@(?:${names.map(escapeRegExp).join('|')})(?=\\s|$)`, 'g')
  let result = ''
  let lastIndex = 0
  for (const match of content.matchAll(pattern)) {
    const index = match.index ?? 0
    result += escapeHtml(content.slice(lastIndex, index))
    const target = mention.targets.get(match[0].slice(1))
    const isMe = target === '__all__' || target === mention.selfId
    let style = ''
    if (isSelf) {
      // 自己发的橙色气泡：半透明白底 + 白字，避免同色系看不清
      style = 'color:#FFFFFF;background:rgba(255,255,255,0.24);border-radius:4px;padding:0 6px;font-weight:600;'
    } else if (isMe) {
      style = 'color:#FFFFFF;background:#FF7D45;border-radius:4px;padding:0 6px;font-weight:500;white-space:nowrap;'
    } else {
      style = 'color:#F0642D;background:#FFF0E8;border-radius:4px;padding:0 6px;font-weight:500;white-space:nowrap;'
    }
    result += `<span style="${style}">${escapeHtml(match[0])}</span>`
    lastIndex = index + match[0].length
  }
  return result + escapeHtml(content.slice(lastIndex))
}

function contentHasEmojiToken(raw: string): boolean {
  const matches = raw.match(EMOJI_TOKEN)
  if (!matches) return false
  return matches.some(m => Boolean(emojiMap(m)))
}

/** 纯文本气泡：转义 + @提及 + 表情 + 链接（对标 PC / Flutter TextMessage，不做 Markdown） */
export function textNeedsRichText(
  content: string,
  mention?: IMentionRender | null,
): boolean {
  if (!content) return false
  if (contentHasMention(content, mention?.targets)) return true
  if (contentHasEmojiToken(content)) return true
  return URL_IN_TEXT.test(content)
}

export function buildTextRichHtml(
  content: string,
  isSelf = false,
  mention?: IMentionRender | null,
): string {
  if (!content) return ''
  const linkColor = isSelf ? '#1A73E8' : '#576B95'
  let html = mention && mention.targets.size
    ? renderMentionsHtml(content, mention, isSelf)
    : escapeHtml(content)

  html = html.replace(EMOJI_TOKEN, (match) => {
    const url = emojiMap(match)
    if (url) {
      return `<img src="${url}" style="width:1.8em;height:1.8em;display:inline-block;vertical-align:middle;margin:0 2px;"></img>`
    }
    return match
  })

  html = html.replace(
    /(https?:\/\/[^\s<]+|beaver:\/\/[^\s<]+)/gi,
    (url) =>
      `<a href="${url}" style="color:${linkColor};text-decoration:underline;word-break:break-all;">${url}</a>`,
  )

  html = html.replace(/\n/g, '<br/>')
  return html
}

/** @deprecated 使用 buildTextRichHtml */
export function buildEmojiRichHtml(content: string): string {
  return buildTextRichHtml(content, false)
}

function themedMarkdownLink(html: string, isSelf: boolean): string {
  const linkColor = isSelf ? '#FFD4B8' : '#FF7D45'
  return html.replace(/<a\s/gi, `<a style="color:${linkColor};text-decoration:underline;" `)
}

/** Markdown 消息正文（对标 PC marked） */
export function renderMarkdownHtml(content: string, isSelf = false): string {
  if (!content) return ''
  try {
    const raw = marked.parse(content) as string
    return themedMarkdownLink(raw, isSelf)
  } catch {
    return buildTextRichHtml(content, isSelf)
  }
}

/** @deprecated 使用 renderMarkdownHtml */
export function buildMarkdownRichHtml(content: string): string {
  return renderMarkdownHtml(content, false)
}