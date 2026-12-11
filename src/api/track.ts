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

import type {
  IReportEventsReq,
  ILogEventsReq,
  IReportEventsRes,
  ILogEventsRes,
} from '@/types/ajax/track'

/** H5/小程序 Lite：无独立埋点上报服务，与 Flutter 本地反馈一致仅内存队列 */
export const reportEventsApi = (_data: IReportEventsReq): Promise<IReportEventsRes> =>
  Promise.resolve('' as unknown as IReportEventsRes)

export const loggerApi = (_data: ILogEventsReq): Promise<ILogEventsRes> =>
  Promise.resolve('' as unknown as ILogEventsRes)