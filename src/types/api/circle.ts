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

export interface ICircleListItem {
  circleId: string
  name: string
  avatar?: string
  description?: string
  memberCount: number
  postCount?: number
  joinType?: number
  role: number
}

export interface IGetMyCircleListRes {
  count: number
  list: ICircleListItem[]
}

export interface ICirclePostFile {
  fileKey: string
  type: number
}

export interface ICirclePreviewComment {
  commentId: string
  userId: string
  userName: string
  content: string
  createdAt: string
}

export interface ICirclePostItem {
  postId: string
  circleId: string
  userId: string
  userName: string
  avatar: string
  title: string
  content: string
  files: ICirclePostFile[]
  commentCount: number
  likeCount: number
  isLiked: boolean
  isTop: boolean
  comments: ICirclePreviewComment[]
  createdAt: string
}

export interface IGetPostListRes {
  count: number
  list: ICirclePostItem[]
}

export interface ICreateCircleReq {
  name: string
  description?: string
  avatar?: string
  joinType?: number
}

export interface ICreateCircleRes {
  circleId: string
  name: string
  description?: string
  avatar?: string
  joinType?: number
  creatorId?: string
  createdAt?: string
}

export interface ICircleSyncReq {
  version: number
}

export interface ICircleSyncItem {
  circleId: string
  name: string
  avatar: string
  memberCount: number
  role: number
  version: number
}

export interface ICircleSyncRes {
  list: ICircleSyncItem[]
}

export interface IGetCircleDetailRes {
  circleId: string
  name: string
  description: string
  avatar: string
  joinType: number
  creatorId: string
  memberCount: number
  postCount: number
  role: number
  createdAt: string
  inviteUrl?: string
}

export interface IJoinCircleReq {
  circleId?: string
  reason?: string
  inviteCode?: string
}

export interface IJoinCircleRes {
  status: number
  circleId?: string
}

export interface IResolveCircleInviteRes {
  code: string
  circleId: string
  name: string
  avatar: string
  description: string
  memberCount: number
  joinType: number
  valid: boolean
  alreadyJoined: boolean
}

export interface ICreatePostReq {
  circleId: string
  title?: string
  content: string
  files?: ICirclePostFile[]
}

export interface ICreatePostRes {
  postId: string
  circleId: string
  userName: string
  createdAt: string
}

export interface IGetPostDetailRes extends ICirclePostItem {
  comments: ICircleCommentItem[]
}

export interface ICircleCommentItem {
  commentId: string
  userId: string
  userName: string
  avatar: string
  content: string
  parentId?: string
  replyToCommentId?: string
  replyToUserName?: string
  createdAt: string
}

export interface ICreateCircleCommentReq {
  postId: string
  content: string
  parentId?: string
  replyToCommentId?: string
}

export interface IGetCircleCommentListRes {
  count: number
  list: ICircleCommentItem[]
}

export interface ICircleMemberItem {
  userId: string
  userName: string
  avatar: string
  role: number
}

export interface IGetCircleMembersRes {
  count: number
  list: ICircleMemberItem[]
}