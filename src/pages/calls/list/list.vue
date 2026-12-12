<template>
  <BeaverLayout title="通话" :show-back="true" @back="goBack">
    <view class="placeholder">
      <text>通话记录</text>
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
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

import BeaverLayout from '@/component/ui/layout/layout.vue'

/** 对齐 Flutter CallsPage：占位页 */
export default {
  name: 'CallsListPage',
  components: { BeaverLayout },
  setup() {
    return {
      goBack: () => uni.navigateBack(),
    }
  },
}
</script>

<style lang="less" scoped>
.placeholder {
  min-height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  color: #636e72;
}
</style>