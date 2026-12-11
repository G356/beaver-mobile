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

import { Room, RoomEvent, Track } from 'livekit-client'

let activeRoom: Room | null = null

export interface IJoinLiveKitOptions {
  liveKitUrl: string
  roomToken: string
  enableVideo: boolean
  remoteAudioMount?: HTMLElement
  localVideoMount?: HTMLVideoElement
  remoteVideoMount?: HTMLVideoElement
  onConnected?: () => void
  onDisconnected?: () => void
}

export async function joinLiveKitCall(options: IJoinLiveKitOptions): Promise<void> {
  await leaveLiveKitCall()
  const room = new Room({ adaptiveStream: true, dynacast: true })
  activeRoom = room

  room.on(RoomEvent.Disconnected, () => {
    options.onDisconnected?.()
  })

  room.on(RoomEvent.TrackSubscribed, (track, _pub, participant) => {
    if (track.kind === Track.Kind.Audio) {
      const el = track.attach() as HTMLAudioElement
      el.autoplay = true
      if (options.remoteAudioMount) {
        options.remoteAudioMount.innerHTML = ''
        options.remoteAudioMount.appendChild(el)
      } else {
        document.body.appendChild(el)
      }
      void el.play().catch(() => undefined)
      return
    }
    if (track.kind === Track.Kind.Video && options.remoteVideoMount) {
      track.attach(options.remoteVideoMount)
      void options.remoteVideoMount.play().catch(() => undefined)
    }
  })

  await room.connect(options.liveKitUrl, options.roomToken)
  await room.localParticipant.setMicrophoneEnabled(true)

  if (options.enableVideo) {
    await room.localParticipant.setCameraEnabled(true)
    const pub = room.localParticipant.getTrackPublication(Track.Source.Camera)
    const videoTrack = pub?.videoTrack
    if (videoTrack && options.localVideoMount) {
      videoTrack.attach(options.localVideoMount)
      void options.localVideoMount.play().catch(() => undefined)
    }
  }

  for (const participant of room.remoteParticipants.values()) {
    for (const pub of participant.trackPublications.values()) {
      const track = pub.track
      if (!track || !pub.isSubscribed) continue
      if (track.kind === Track.Kind.Audio && options.remoteAudioMount) {
        const el = track.attach() as HTMLAudioElement
        options.remoteAudioMount.appendChild(el)
      }
      if (track.kind === Track.Kind.Video && options.remoteVideoMount) {
        track.attach(options.remoteVideoMount)
      }
    }
  }

  options.onConnected?.()
}

export async function leaveLiveKitCall(): Promise<void> {
  if (!activeRoom) return
  try {
    await activeRoom.disconnect()
  } finally {
    activeRoom = null
  }
}

export function toggleLiveKitMic(enabled: boolean): void {
  void activeRoom?.localParticipant.setMicrophoneEnabled(enabled)
}

export function toggleLiveKitCamera(enabled: boolean): void {
  void activeRoom?.localParticipant.setCameraEnabled(enabled)
}