<template>
  <view class="page">
    <BeaverLayout :title="title" :show-back="true" @back="goBack">
      <web-view v-if="url" :src="url" class="web" />
      <view v-else class="empty">无效链接</view>
    </BeaverLayout>
  </view>
</template>

<script lang="ts">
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

import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/ui/layout/layout.vue'

export default {
  name: 'CommonWebviewPage',
  components: { BeaverLayout },
  setup() {
    const url = ref('')
    const title = ref('网页')

    onLoad((query?: Record<string, string>) => {
      const raw = query?.url || query?.ur || ''
      if (raw) {
        try {
          url.value = decodeURIComponent(raw)
        } catch {
          url.value = raw
        }
      }
      const t = query?.title
      if (t) {
        try {
          title.value = decodeURIComponent(t)
        } catch {
          title.value = t
        }
      }
    })

    return {
      url,
      title,
      goBack: () => uni.navigateBack(),
    }
  },
}
</script>

<style lang="less" scoped>
.web {
  width: 100%;
  height: calc(100vh - 88px);
}

.empty {
  padding: 48rpx;
  text-align: center;
  color: #636e72;
}
</style>