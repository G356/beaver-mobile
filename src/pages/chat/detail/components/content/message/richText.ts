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

import { marked } from 'marked'
import { emojiMap } from '@/utils/emoji/emoji'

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

function contentHasEmojiToken(raw: string): boolean {
  const matches = raw.match(EMOJI_TOKEN)
  if (!matches) return false
  return matches.some(m => Boolean(emojiMap(m)))
}

/** 纯文本气泡：转义 + 表情 + 链接（对标 PC / Flutter TextMessage，不做 Markdown） */
export function textNeedsRichText(content: string): boolean {
  if (!content) return false
  if (contentHasEmojiToken(content)) return true
  return URL_IN_TEXT.test(content)
}

export function buildTextRichHtml(content: string, isSelf = false): string {
  if (!content) return ''
  const linkColor = isSelf ? '#1A73E8' : '#576B95'
  let html = escapeHtml(content)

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