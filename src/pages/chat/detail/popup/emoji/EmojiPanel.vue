<template>
  <view class="emoji-panel-shell" :style="shellStyle">
    <view class="emoji-content">
      <view v-if="activeTab === 'default'" class="content-inner">
        <DefaultEmojiList :emojis="defaultEmojis" />
      </view>

      <view v-else-if="activeTab === 'favorite'" class="content-inner">
        <view v-if="favoriteEmojis.length === 0" class="empty-state">
          <image class="empty-icon" src="/static/img/chat/panel-favorite-empty.svg" mode="aspectFit" />
          <text class="empty-text">暂无收藏表情</text>
        </view>
        <FavoriteEmojiList v-else :emojis="favoriteEmojis" />
      </view>

      <view v-else class="content-inner">
        <view v-if="loadingPackage" class="loading-state">
          <text class="loading-text">加载中...</text>
        </view>
        <PackageEmojiList
          v-else
          :emojis="packageEmojisMap[activeTab] || []"
        />
      </view>
    </view>

    <view class="emoji-tabs">
      <view class="emoji-tabs-inner">
        <view class="tab-item" @tap="onTabTap('shop')">
          <image class="tab-icon" src="/static/img/chat/panel-store.svg" mode="aspectFit" />
        </view>

        <view
          class="tab-item"
          :class="{ 'tab-item--active': activeTab === 'default' }"
          @tap="onTabTap('default')"
        >
          <image
            class="tab-icon"
            :src="activeTab === 'default' ? '/static/img/chat/panel-face-active.svg' : '/static/img/chat/panel-face.svg'"
            mode="aspectFit"
          />
        </view>

        <view
          class="tab-item"
          :class="{ 'tab-item--active': activeTab === 'favorite' }"
          @tap="onTabTap('favorite')"
        >
          <image
            class="tab-icon"
            :src="activeTab === 'favorite' ? '/static/img/chat/panel-favorite-active.svg' : '/static/img/chat/panel-favorite.svg'"
            mode="aspectFit"
          />
        </view>

        <view
          v-for="pkg in userFavoritePackages"
          :key="pkg.packageId"
          class="tab-item tab-item--package"
          :class="{ 'tab-item--active': activeTab === pkg.packageId }"
          @tap="onTabTap(pkg.packageId)"
        >
          <image class="tab-cover" :src="getImageUrl(pkg.coverFile)" mode="aspectFit" />
        </view>
      </view>
    </view>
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

import { ref, reactive, computed, onMounted } from 'vue'
import { emojiList } from '@/utils/emoji/emoji'
import { usePageChatStore } from '@/pinia/page/pageChat/pageChat'
import {
  getEmojisListApi,
  getEmojiPackageDetailApi,
  getUserFavoritePackagesApi,
} from '@/api/emoji'
import { previewOnlineFileApi } from '@/api/file'
import type { IEmojiItem, IEmojiPackageItem } from '@/types/ajax/emoji'
import defaultEmojiList from './components/defaultEmojiList.vue'
import favoriteEmojiList from './components/emojiList.vue'
import packageEmojiList from './components/packageEmojiList.vue'

export default {
  name: 'emojiPanel',
  components: {
    DefaultEmojiList: defaultEmojiList,
    FavoriteEmojiList: favoriteEmojiList,
    PackageEmojiList: packageEmojiList,
  },
  emits: ['openEmojiStore'],
  setup(_props, { emit }) {
    const pageChatStore = usePageChatStore()
    const activeTab = ref<'default' | 'favorite' | string>('default')
    const favoriteEmojis = ref<IEmojiItem[]>([])
    const userFavoritePackages = ref<IEmojiPackageItem[]>([])
    const packageEmojisMap = reactive<Record<string, IEmojiItem[]>>({})
    const loadingPackage = ref(false)

    const defaultEmojis = computed(() => emojiList)

    const shellStyle = computed(() => {
      const info = uni.getSystemInfoSync()
      const ratio = info.windowWidth / 750
      return {
        height: `${pageChatStore.emojiHeight * ratio}px`,
      }
    })

    const getImageUrl = (fileName: string) => {
      if (!fileName) return ''
      if (fileName.startsWith('http://') || fileName.startsWith('https://')) {
        return fileName
      }
      return previewOnlineFileApi(fileName)
    }

    const loadFavoriteEmojis = async () => {
      try {
        const res = await getEmojisListApi({ page: 1, size: 50 })
        favoriteEmojis.value = (res.result.list || []).sort((a: IEmojiItem & { createdAt?: string; create_at?: string }, b: IEmojiItem & { createdAt?: string; create_at?: string }) => {
          return new Date(b.createdAt || b.create_at || 0).getTime() - new Date(a.createdAt || a.create_at || 0).getTime()
        })
      } catch (error) {
        console.error('加载收藏表情失败:', error)
      }
    }

    const loadUserFavoritePackages = async () => {
      try {
        const res = await getUserFavoritePackagesApi({ page: 1, size: 10 })
        userFavoritePackages.value = (res.result.list || []).sort((a: IEmojiPackageItem & { createdAt?: string; create_at?: string }, b: IEmojiPackageItem & { createdAt?: string; create_at?: string }) => {
          return new Date(b.createdAt || b.create_at || 0).getTime() - new Date(a.createdAt || a.create_at || 0).getTime()
        })
      } catch (error) {
        console.error('加载用户收藏表情包失败:', error)
      }
    }

    const ensurePackageEmojis = async (packageId: string) => {
      if (packageEmojisMap[packageId]?.length) return
      loadingPackage.value = true
      try {
        const res = await getEmojiPackageDetailApi({ packageId })
        packageEmojisMap[packageId] = res.result?.emojis || []
      } catch (error) {
        console.error('加载表情包详情失败:', error)
        packageEmojisMap[packageId] = []
      } finally {
        loadingPackage.value = false
      }
    }

    const onTabTap = async (tabId: string) => {
      if (tabId === 'shop') {
        emit('openEmojiStore')
        return
      }
      activeTab.value = tabId
      if (tabId === 'favorite') {
        await loadFavoriteEmojis()
      } else if (tabId !== 'default') {
        await ensurePackageEmojis(tabId)
      }
    }

    onMounted(async () => {
      activeTab.value = 'default'
      await Promise.all([loadFavoriteEmojis(), loadUserFavoritePackages()])
    })

    return {
      activeTab,
      favoriteEmojis,
      userFavoritePackages,
      packageEmojisMap,
      loadingPackage,
      defaultEmojis,
      shellStyle,
      getImageUrl,
      onTabTap,
    }
  },
}
</script>

<style lang="scss" scoped>
.emoji-panel-shell {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 104;
  display: flex;
  flex-direction: column;
  width: 100%;
  background: #f8fafc;
  border-top: 1rpx solid #e9edf2;
  overflow: hidden;
  box-sizing: border-box;
  transform: translateZ(0);
}

.emoji-content {
  flex: 1;
  min-height: 0;
  width: 100%;
  position: relative;
  overflow-x: hidden;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  box-sizing: border-box;
}

.content-inner {
  width: 100%;
  min-height: 100%;
  padding: 0 8rpx;
  box-sizing: border-box;
}

.emoji-tabs {
  flex-shrink: 0;
  width: 100%;
  height: 96rpx;
  background: #ffffff;
  border-top: 1rpx solid #f1f2f6;
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
}

.emoji-tabs-inner {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  height: 96rpx;
  width: max-content;
  min-width: 100%;
}

.tab-item {
  flex-shrink: 0;
  width: 100rpx;
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;

  &--active {
    background: #f1f2f6;
  }

  &--package {
    padding: 20rpx;
    box-sizing: border-box;
  }
}

.tab-icon {
  width: 48rpx;
  height: 48rpx;
}

.tab-cover {
  width: 56rpx;
  height: 56rpx;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80rpx 0;

  .empty-icon {
    width: 96rpx;
    height: 96rpx;
    opacity: 0.35;
    margin-bottom: 24rpx;
  }

  .empty-text {
    font-size: 26rpx;
    color: #b2bec3;
  }
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80rpx 0;

  .loading-text {
    font-size: 26rpx;
    color: #99a3ad;
  }
}
</style>