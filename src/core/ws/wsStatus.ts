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

/** 对标 Flutter lib/store/ws — 仅连接/收取 UI 状态，不经 Pinia */
export enum WsConnectionStatus {
  connected = 'connected',
  connecting = 'connecting',
  syncing = 'syncing',
  disconnected = 'disconnected',
}

type WsStatusListener = (status: WsConnectionStatus) => void

class WsStatusCenter {
  private status: WsConnectionStatus = WsConnectionStatus.connecting
  private listeners = new Set<WsStatusListener>()

  get current(): WsConnectionStatus {
    return this.status
  }

  get showBanner(): boolean {
    return this.status !== WsConnectionStatus.connected
  }

  get bannerText(): string {
    switch (this.status) {
      case WsConnectionStatus.connecting:
        return '连接中...'
      case WsConnectionStatus.syncing:
        return '收取中...'
      case WsConnectionStatus.disconnected:
        return '网络未连接'
      default:
        return ''
    }
  }

  subscribe(listener: WsStatusListener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private emit() {
    for (const listener of this.listeners) {
      listener(this.status)
    }
  }

  setConnecting() {
    if (this.status === WsConnectionStatus.connecting) {
      return
    }
    this.status = WsConnectionStatus.connecting
    this.emit()
  }

  setSyncing() {
    this.status = WsConnectionStatus.syncing
    this.emit()
  }

  setConnected() {
    this.status = WsConnectionStatus.connected
    this.emit()
  }

  setDisconnected() {
    this.status = WsConnectionStatus.disconnected
    this.emit()
  }
}

export const wsStatus = new WsStatusCenter()