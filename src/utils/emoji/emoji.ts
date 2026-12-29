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

/** 与 beaver-flutter `lib/shared/utils/emoji.dart` 默认表情列表一致 */

export interface EmojiListItem {
  name: string
  icon: string
}

/**
 * H5 开发服对 `/static/emoji/中文名.png` 会回退成 index.html，必须用 Vite 资源 URL。
 */
const emojiPngModules = import.meta.glob<string>('../../static/emoji/*.png', {
  eager: true,
  import: 'default',
})

const emojiUrlByFile: Record<string, string> = {}
Object.keys(emojiPngModules).forEach((modulePath) => {
  const fileName = modulePath.split('/').pop()
  if (fileName) {
    emojiUrlByFile[fileName] = emojiPngModules[modulePath]
  }
})

export function packEmojiUrl(fileName: string): string {
  return emojiUrlByFile[fileName] || ''
}

/** H5 `<img>` 使用：补全 origin */
export function resolveEmojiAssetUrl(path: string): string {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  // #ifdef H5
  if (typeof window !== 'undefined' && path.startsWith('/')) {
    return `${window.location.origin}${path}`
  }
  // #endif
  return path
}

export const emojiList: EmojiListItem[] = [
  { name: '[微笑]', icon: packEmojiUrl('微笑-1.png') },
  { name: '[亲吻]', icon: packEmojiUrl('亲吻.png') },
  { name: '[亲吻1]', icon: packEmojiUrl('亲吻-1.png') },
  { name: '[亲吻2]', icon: packEmojiUrl('亲吻-2.png') },
  { name: '[睡觉]', icon: packEmojiUrl('睡觉.png') },
  { name: '[生病]', icon: packEmojiUrl('生病.png') },
  { name: '[震惊]', icon: packEmojiUrl('震惊-1.png') },
  { name: '[害怕]', icon: packEmojiUrl('害怕.png') },
  { name: '[害怕1]', icon: packEmojiUrl('害怕-1.png') },
  { name: '[闭嘴]', icon: packEmojiUrl('闭嘴.png') },
  { name: '[难过]', icon: packEmojiUrl('难过.png') },
  { name: '[难过1]', icon: packEmojiUrl('难过-1.png') },
  { name: '[静音]', icon: packEmojiUrl('静音.png') },
  { name: '[面无表情]', icon: packEmojiUrl('面无表情.png') },
  { name: '[面无表情1]', icon: packEmojiUrl('面无表情-1.png') },
  { name: '[口罩]', icon: packEmojiUrl('口罩.png') },
  { name: '[热恋]', icon: packEmojiUrl('热恋.png') },
  { name: '[笑哭]', icon: packEmojiUrl('笑哭.png') },
  { name: '[受伤]', icon: packEmojiUrl('受伤.png') },
  { name: '[开心]', icon: packEmojiUrl('开心.png') },
  { name: '[开心1]', icon: packEmojiUrl('开心-1.png') },
  { name: '[开心2]', icon: packEmojiUrl('开心-2.png') },
  { name: '[懵B]', icon: packEmojiUrl('懵B.png') },
  { name: '[魔鬼]', icon: packEmojiUrl('魔鬼.png') },
  { name: '[哭]', icon: packEmojiUrl('哭.png') },
  { name: '[哭1]', icon: packEmojiUrl('哭-1.png') },
  { name: '[头晕]', icon: packEmojiUrl('头晕.png') },
  { name: '[酷]', icon: packEmojiUrl('酷.png') },
  { name: '[酷1]', icon: packEmojiUrl('酷-1.png') },
  { name: '[生气]', icon: packEmojiUrl('生气.png') },
  { name: '[迷茫]', icon: packEmojiUrl('迷茫.png') },
  { name: '[中毒]', icon: packEmojiUrl('中毒.png') },
  { name: '[中毒1]', icon: packEmojiUrl('中毒-1.png') },
  { name: '[天使]', icon: packEmojiUrl('天使.png') },
  { name: '[眼红]', icon: packEmojiUrl('眼红.png') },
  { name: '[笑]', icon: packEmojiUrl('笑.png') },
  { name: '[笑1]', icon: packEmojiUrl('笑-1.png') },
]

export const emojiMap = (name: string) => {
  const item = emojiList.find((e) => e.name === name)
  return item?.icon
}

export const getEmojiPath = (name: string) => emojiMap(name)