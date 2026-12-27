<template>
  <BeaverLayout :title="title" :show-back="true" :scrollable="false" @back="goBack">
    <view class="page">
      <view class="search-bar">
        <view class="search-box">
          <image src="/static/img/friend/search-icon.svg" class="search-icon" mode="aspectFit" />
          <input
            v-model="keyword"
            class="search-input"
            placeholder="搜索好友"
            placeholder-style="color: #B2BEC3"
          />
          <image
            v-if="keyword"
            src="/static/img/userConfig/clear-icon.svg"
            class="clear-icon"
            mode="aspectFit"
            @click="keyword = ''"
          />
        </view>
      </view>

      <scroll-view scroll-y class="list">
        <view v-if="!filteredContacts.length" class="empty">
          {{ keyword ? '未搜索到好友' : '暂无好友' }}
        </view>
        <block v-else>
          <view
            v-for="contact in filteredContacts"
            :key="contact.userId"
            class="row"
            :class="{ disabled: isDisabled(contact.userId) }"
            @click="toggle(contact)"
          >
            <view class="check" :class="{ on: isSelected(contact.userId) }">
              <text v-if="isSelected(contact.userId)" class="check-mark">✓</text>
            </view>
            <view class="avatar-wrap" :class="{ disabled: isDisabled(contact.userId) }">
              <BeaverImage
                :file-name="contact.fileName"
                mode="aspectFill"
                image-class="avatar"
              />
            </view>
            <text class="name">{{ contact.notice || contact.nickname }}</text>
            <text v-if="isDisabled(contact.userId)" class="disabled-tag">不可选</text>
          </view>
        </block>
      </scroll-view>

      <view class="bottom-bar">
        <text class="count" :class="{ active: selected.length > 0 }">
          {{ selected.length ? `已选择 ${selected.length} 人` : '请从列表选择好友' }}
        </text>
        <view class="confirm" :class="{ disabled: !selected.length }" @click="confirm">
          <text>确定{{ selected.length ? ` (${selected.length})` : '' }}</text>
        </view>
      </view>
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

import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import { useFriendStore } from '@/pinia/friend/friend'
import type { IFriendInfo } from '@/types/ajax/friend'

const decodeParam = (raw: string): string => {
  let value = raw
  for (let i = 0; i < 2; i++) {
    try {
      const next = decodeURIComponent(value)
      if (next === value) break
      value = next
    } catch {
      break
    }
  }
  return value
}

export default {
  name: 'SelectFriend',
  // uni-app 会把路由 query（title/disabled 等）作为 attrs 透传到页面根节点，
  // 根节点是 BeaverLayout 且同名 prop 为 title，透传会把 setup 里解码后的标题覆盖掉
  inheritAttrs: false,
  components: { BeaverLayout, BeaverImage },
  setup() {
    const title = ref('选择好友')
    const keyword = ref('')
    const disabledIds = ref<string[]>([])
    const selected = ref<IFriendInfo[]>([])
    const friendStore = useFriendStore()

    const filteredContacts = computed(() => {
      const q = keyword.value.trim().toLowerCase()
      return friendStore.humanFriendList.filter((c) => {
        const name = c.notice || c.nickname
        return !q || name.toLowerCase().includes(q)
      })
    })

    onLoad((query) => {
      if (query?.title) {
        title.value = decodeParam(String(query.title))
      }
      const raw = query?.disabled as string | undefined
      if (raw) {
        const decoded = decodeParam(raw)
        try {
          disabledIds.value = JSON.parse(decoded) as string[]
        } catch {
          disabledIds.value = decoded.split(',').filter(Boolean)
        }
      }
    })

    const isDisabled = (userId: string) => disabledIds.value.includes(userId)
    const isSelected = (userId: string) => selected.value.some(s => s.userId === userId)

    const toggle = (contact: IFriendInfo) => {
      if (isDisabled(contact.userId)) return
      const idx = selected.value.findIndex(s => s.userId === contact.userId)
      if (idx >= 0) {
        selected.value.splice(idx, 1)
      } else {
        selected.value.push(contact)
      }
    }

    const confirm = () => {
      if (!selected.value.length) return
      const channel = (uni as any).getOpenerEventChannel?.()
      if (channel) {
        channel.emit(
          'selected',
          selected.value.map(s => ({ userId: s.userId, nickname: s.nickname, fileName: s.fileName })),
        )
      }
      uni.navigateBack()
    }

    return {
      title,
      keyword,
      filteredContacts,
      selected,
      isDisabled,
      isSelected,
      toggle,
      confirm,
      goBack: () => uni.navigateBack(),
    }
  },
}
</script>

<style lang="less" scoped>
.page {
  height: calc(100vh - 88px);
  display: flex;
  flex-direction: column;
  background: #fff;
}

.search-bar {
  padding: 24rpx 32rpx;
  background: #fff;

  .search-box {
    height: 80rpx;
    padding: 0 24rpx;
    border-radius: 12rpx;
    background: #f1f2f6;
    display: flex;
    align-items: center;

    .search-icon {
      width: 40rpx;
      height: 40rpx;
      margin-right: 16rpx;
      flex-shrink: 0;
    }

    .search-input {
      flex: 1;
      height: 80rpx;
      font-size: 30rpx;
      color: #2d3436;
    }

    .clear-icon {
      width: 36rpx;
      height: 36rpx;
      margin-left: 12rpx;
      flex-shrink: 0;
    }
  }
}

.list {
  flex: 1;
  height: 0;
  background: #fff;
}

.row {
  display: flex;
  align-items: center;
  padding: 24rpx 32rpx;
  position: relative;

  &.disabled .name,
  &.disabled .check {
    opacity: 0.45;
  }

  &.disabled::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 1rpx;
    background: #ebeef5;
  }

  .check {
    width: 48rpx;
    height: 48rpx;
    border-radius: 50%;
    box-sizing: border-box;
    border: 3rpx solid #dfe6e9;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 32rpx;
    flex-shrink: 0;

    &.on {
      background: #ff7d45;
      border-color: #ff7d45;

      .check-mark {
        color: #fff;
        font-size: 28rpx;
        font-weight: 700;
        line-height: 1;
      }
    }
  }

  .avatar-wrap {
    width: 88rpx;
    height: 88rpx;
    margin-right: 24rpx;
    flex-shrink: 0;

    &.disabled {
      opacity: 0.5;
    }

    .avatar {
      width: 100%;
      height: 100%;
      display: block;
      border-radius: 16rpx;
    }
  }

  .name {
    flex: 1;
    font-size: 32rpx;
    font-weight: 500;
    color: #2d3436;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .disabled-tag {
    margin-left: 16rpx;
    font-size: 24rpx;
    color: #b2bec3;
    flex-shrink: 0;
  }
}

.empty {
  padding: 120rpx 32rpx;
  text-align: center;
  font-size: 28rpx;
  color: #b2bec3;
}

.bottom-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  background: #f9fafb;
  border-top: 1rpx solid #ebeef5;

  .count {
    font-size: 30rpx;
    color: #b2bec3;

    &.active {
      font-weight: 600;
      color: #2d3436;
    }
  }

  .confirm {
    padding: 20rpx 48rpx;
    border-radius: 12rpx;
    background: #ff7d45;
    color: #fff;
    font-size: 30rpx;
    font-weight: 600;

    &.disabled {
      background: #ffd1bd;
    }
  }
}
</style>
