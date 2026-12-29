<template>
  <BeaverLayout title="表情商店" :show-back="true" @back="goBack">
    <view v-if="loading" class="center">加载中…</view>
    <view v-else-if="!packages.length" class="center muted">暂无表情包</view>
    <view v-else class="grid">
      <view
        v-for="item in packages"
        :key="item.packageId"
        class="card"
      >
        <image class="cover" :src="coverUrl(item.coverFile)" mode="aspectFill" />
        <view v-if="item.type === 'official'" class="tag">官方</view>
        <view class="meta">
          <text class="title">{{ item.title }}</text>
          <text class="sub">{{ item.emojiCount }} 个表情</text>
          <view
            class="btn"
            :class="{ 'btn--done': item.isCollected }"
            @click.stop="toggleFavorite(item)"
          >
            {{ item.isCollected ? '已添加' : '添加' }}
          </view>
        </view>
      </view>
    </view>
  </BeaverLayout>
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

import { ref, onMounted } from 'vue'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import { getEmojiPackagesApi, updateFavoriteEmojiPackageApi } from '@/api/emoji'
import { previewOnlineFileApi } from '@/api/file'
import type { IEmojiPackageItem } from '@/types/ajax/emoji'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'emojiShopPage',
  components: { BeaverLayout },
  setup() {
    const loading = ref(true)
    const packages = ref<IEmojiPackageItem[]>([])

    const goBack = () => {
      const pages = getCurrentPages()
      if (pages.length > 1) {
        uni.navigateBack()
        return
      }
      uni.navigateBack({
        fail: () => {
          uni.reLaunch({ url: '/pages/chat/list/list' })
        },
      })
    }

    const coverUrl = (file: string) => {
      if (!file) return ''
      return file.startsWith('http') ? file : previewOnlineFileApi(file)
    }

    const load = async () => {
      loading.value = true
      try {
        const res = await getEmojiPackagesApi({ page: 1, size: 50 })
        if (res.code === 0 && res.result) {
          packages.value = res.result.list || []
        } else {
          packages.value = []
          showToast(res.msg || '加载失败', 2000, 'none')
        }
      } catch {
        packages.value = []
        showToast('加载失败', 2000, 'error')
      } finally {
        loading.value = false
      }
    }

    const toggleFavorite = async (item: IEmojiPackageItem) => {
      const type = item.isCollected ? 'unfavorite' : 'favorite'
      const res = await updateFavoriteEmojiPackageApi({ packageId: item.packageId, type })
      if (res.code === 0) {
        item.isCollected = !item.isCollected
        showToast(item.isCollected ? '订阅成功' : '已取消订阅', 2000, 'success')
        void load()
      } else {
        showToast(res.msg || '操作失败', 2000, 'none')
      }
    }

    onMounted(() => {
      void load()
    })

    return { loading, packages, coverUrl, toggleFavorite, goBack }
  },
}
</script>

<style lang="less" scoped>
.center {
  padding: 120rpx 0;
  text-align: center;
  color: #636e72;

  &.muted {
    color: #b2bec3;
  }
}

.grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  padding: 24rpx;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
  width: 100%;
}

.card {
  position: relative;
  width: calc(50% - 12rpx);
  margin-bottom: 24rpx;
  background: #fff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.04);
}

.cover {
  width: 100%;
  height: 260rpx;
  background: #f1f2f6;
  display: block;
}

.tag {
  position: absolute;
  top: 12rpx;
  right: 12rpx;
  padding: 4rpx 12rpx;
  font-size: 20rpx;
  color: #fff;
  background: #ff7d45;
  border-radius: 8rpx;
}

.meta {
  padding: 16rpx 20rpx 20rpx;

  .title {
    display: block;
    font-size: 28rpx;
    font-weight: 600;
    color: #1d2129;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .sub {
    display: block;
    margin-top: 8rpx;
    font-size: 22rpx;
    color: #86909c;
  }

  .btn {
    margin-top: 16rpx;
    line-height: 60rpx;
    text-align: center;
    font-size: 24rpx;
    font-weight: 500;
    color: #fff;
    background: #ff7d45;
    border-radius: 30rpx;

    &--done {
      color: #4e5969;
      background: #f2f3f5;
    }
  }
}
</style>