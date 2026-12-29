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

import type { IAiArtifact, IAiToolStep, ILgPayload } from '@/types/ai/chat'

const TOOL_LABELS: Record<string, string> = {
  read_file: '读取文件',
  write_file: '写入文件',
  str_replace: '修改文件',
  bash: '执行命令',
  grep: '搜索',
  glob: '匹配文件',
  ls: '列出目录',
  task: '子任务',
  invoke_cloud_tool: '调用云端工具',
}

export function bareToolName(name: string): string {
  const idx = name.lastIndexOf('__')
  if (idx < 0) return name
  return name.substring(idx + 2)
}

function clip(text: string, max = 1200): string {
  if (text.length <= max) return text
  return `${text.substring(0, max)}\n…`
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return null
}

function textOf(value: unknown): string {
  if (value == null) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  try {
    return JSON.stringify(value)
  } catch {
    return ''
  }
}

function argsOf(input: unknown): Record<string, unknown> | null {
  if (typeof input === 'string') {
    const t = input.trim()
    if (!t.startsWith('{') && !t.startsWith('[')) return null
    try {
      return argsOf(JSON.parse(t))
    } catch {
      return null
    }
  }
  const record = asRecord(input)
  if (!record) return null
  for (const key of ['input', 'args', 'arguments']) {
    const nested = record[key]
    if (nested == null || nested === input) continue
    const parsed = argsOf(nested)
    if (
      parsed &&
      (parsed.path != null ||
        parsed.file_path != null ||
        parsed.filePath != null ||
        parsed.command != null ||
        parsed.content != null)
    ) {
      return parsed
    }
  }
  return record
}

function pathOf(input: unknown): string {
  const record = argsOf(input)
  if (!record) return ''
  const raw = record.path ?? record.file_path ?? record.filePath ?? ''
  return typeof raw === 'string' ? raw : ''
}

function inputTextOf(input: unknown): string {
  const record = argsOf(input)
  if (!record) return clip(textOf(input))
  const command = record.command
  if (typeof command === 'string' && command) return clip(command)
  const path = pathOf(record)
  const pattern = record.pattern
  const patternText = typeof pattern === 'string' ? pattern : ''
  const parts = [path, patternText].filter(Boolean)
  if (parts.length) return parts.join(' · ')
  return clip(textOf(record))
}

function baseName(path: string): string {
  const parts = path.replace(/\\/g, '/').split('/').filter(Boolean)
  if (!parts.length) return path || '文件'
  return parts[parts.length - 1]
}

function newId(prefix: string): string {
  const rand = Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, '0')
  return `${prefix}_${Date.now()}_${rand}`
}

function artifactFromWrite(step: IAiToolStep, input: unknown): IAiArtifact | null {
  if (bareToolName(step.name) !== 'write_file' || step.status !== 'done') return null
  const record = argsOf(input)
  const content = record?.content
  if (typeof content !== 'string' || !content.trim()) return null
  const path = step.path || pathOf(input)
  const lower = path.toLowerCase()
  const isHtml =
    lower.endsWith('.html') ||
    lower.endsWith('.htm') ||
    /^\s*<!doctype html/i.test(content) ||
    /^\s*<html/i.test(content)
  return {
    id: newId('art'),
    name: baseName(path),
    type: isHtml ? 'html' : 'md',
    content,
    timestamp: Date.now(),
    path,
  }
}

export interface IApplyLgResult {
  tools: IAiToolStep[]
  artifact: IAiArtifact | null
}

export function applyLgEvent(tools: IAiToolStep[], payload: ILgPayload): IApplyLgResult {
  const raw = payload.name
  const kind = raw.split(':')[0]
  if (kind !== 'on_tool_start' && kind !== 'on_tool_end' && kind !== 'on_tool_error') {
    return { tools, artifact: null }
  }

  const toolName = bareToolName(
    (payload.content ||
      (raw.split(':').length > 1 ? raw.split(':')[1] : 'tool') ||
      'tool').trim(),
  )

  let data: Record<string, unknown> = {}
  if (payload.dataJson) {
    try {
      data = asRecord(JSON.parse(payload.dataJson)) ?? {}
    } catch {
      data = {}
    }
  }

  if (kind === 'on_tool_start') {
    const step: IAiToolStep = {
      id: newId('tool'),
      name: toolName,
      label: TOOL_LABELS[toolName] ?? toolName,
      status: 'running',
      inputText: inputTextOf(data.input),
      path: pathOf(data.input),
      rawInput: textOf(data.input),
      outputText: '',
    }
    return { tools: [...tools, step], artifact: null }
  }

  let realIndex = -1
  for (let i = tools.length - 1; i >= 0; i -= 1) {
    if (tools[i].name === toolName && tools[i].status === 'running') {
      realIndex = i
      break
    }
  }
  if (realIndex < 0) return { tools, artifact: null }

  const prev = tools[realIndex]
  const next: IAiToolStep = {
    ...prev,
    status: kind === 'on_tool_error' ? 'error' : 'done',
    path: prev.path || pathOf(data.input),
    inputText: prev.inputText || inputTextOf(data.input),
    outputText: clip(textOf(data.output)),
    rawInput: data.input != null ? textOf(data.input) : prev.rawInput,
  }
  const copied = [...tools]
  copied[realIndex] = next

  let input: unknown = data.input
  if (input == null && next.rawInput) {
    try {
      input = JSON.parse(next.rawInput)
    } catch {
      input = null
    }
  }
  return { tools: copied, artifact: artifactFromWrite(next, input) }
}

export interface IAiFileCard {
  path: string
  name: string
  label: string
}

export function collectFileCards(tools: IAiToolStep[]): IAiFileCard[] {
  const fileTools = new Set(['write_file', 'str_replace'])
  const seen = new Set<string>()
  const files: IAiFileCard[] = []
  for (const step of tools) {
    const bare = bareToolName(step.name)
    if (!fileTools.has(bare)) continue
    if (!step.path || seen.has(step.path)) continue
    seen.add(step.path)
    files.push({
      path: step.path,
      name: baseName(step.path),
      label: step.label,
    })
  }
  return files
}

export function lgPayloadFromStreamBody(body: {
  dataJson?: string
  name?: string
  content?: string
}): ILgPayload {
  const rawJson = body.dataJson ?? ''
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson)
      const map = asRecord(parsed)
      if (map) {
        return {
          name: String(map.name ?? ''),
          content: String(map.content ?? ''),
          dataJson: String(map.dataJson ?? rawJson),
        }
      }
    } catch {
      // fall through
    }
  }
  return {
    name: String(body.name ?? ''),
    content: String(body.content ?? ''),
    dataJson: rawJson,
  }
}