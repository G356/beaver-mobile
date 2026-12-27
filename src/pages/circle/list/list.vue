<template>
  <BeaverLayout title="我的圈子" :show-back="true" :scrollable="false" @back="goBack">
    <view class="circle-page">
      <view v-if="loading && list.length === 0" class="state">
        <view class="spinner" />
      </view>

      <view v-else-if="list.length === 0" class="empty">
        <image src="/static/img/friend/circle-empty.svg" class="empty-icon" mode="aspectFit" />
        <text class="empty-title">还没有加入任何圈子</text>
        <text class="empty-desc">圈子仅支持邀请或分享链接加入，暂不提供搜索发现</text>
      </view>

      <scroll-view
        v-else
        scroll-y
        class="scroll"
        refresher-enabled
        refresher-background="#F9FAFB"
        :refresher-triggered="refreshing"
        :lower-threshold="120"
        @refresherrefresh="onRefresh"
        @scrolltolower="loadMore"
      >
        <view class="list">
          <view
            v-for="item in list"
            :key="item.circleId"
            class="item"
            @click="openCircle(item)"
          >
            <view class="avatar">
              <BeaverImage
                v-if="item.avatar"
                :file-name="item.avatar"
                mode="aspectFill"
                image-class="avatar-img"
              />
            </view>
            <view class="info">
              <text class="name">{{ item.name || '圈子' }}</text>
              <text class="sub">{{ subtitle(item) }}</text>
            </view>
            <image src="/static/img/setting/arrow-right.svg" class="arrow" mode="aspectFit" />
          </view>
        </view>
      </scroll-view>

      <view class="fab" @click="openCreate">
        <image src="/static/groupList/add.svg" class="fab-icon" mode="aspectFit" />
      </view>

      <createCircleDialog v-model="createOpen" @created="onCreated" />
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref, onMounted } from 'vue'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import createCircleDialog from './components/createCircleDialog.vue'
import { getMyCircleListApi } from '@/api/circle'
import type { ICircleListItem, ICreateCircleRes } from '@/types/api/circle'
import { showToast } from '@/component/ui/toast/index'
import { circleBusiness } from '@/core/business/circle/circle'
import { useCircleStore } from '@/pinia/circle/circle'

const PAGE_SIZE = 30

export default {
  name: 'CircleList',
  components: { BeaverLayout, BeaverImage, createCircleDialog },
  setup() {
    const list = ref<ICircleListItem[]>([])
    const loading = ref(false)
    const refreshing = ref(false)
    const loadingMore = ref(false)
    const page = ref(1)
    const hasMore = ref(true)
    const createOpen = ref(false)

    const fetchPage = async (targetPage: number) => {
      const res = await getMyCircleListApi(targetPage, PAGE_SIZE)
      if (res.code !== 0) return []
      return res.result?.list || []
    }

    const reload = async () => {
      page.value = 1
      hasMore.value = true
      loading.value = true
      try {
        const rows = await fetchPage(1)
        list.value = rows
        hasMore.value = rows.length >= PAGE_SIZE
      } finally {
        loading.value = false
      }
    }

    const onRefresh = async () => {
      refreshing.value = true
      try {
        await reload()
      } finally {
        refreshing.value = false
      }
    }

    const loadMore = async () => {
      if (loading.value || loadingMore.value || !hasMore.value) return
      loadingMore.value = true
      try {
        const next = page.value + 1
        const rows = await fetchPage(next)
        page.value = next
        list.value = [...list.value, ...rows]
        hasMore.value = rows.length >= PAGE_SIZE
      } finally {
        loadingMore.value = false
      }
    }

    const subtitle = (item: ICircleListItem) => {
      const desc = item.description?.trim()
      return desc ? desc : `${item.memberCount} 位成员`
    }

    const openCircle = (item: ICircleListItem) => {
      const query = [
        `circleId=${encodeURIComponent(item.circleId)}`,
        `name=${encodeURIComponent(item.name)}`,
        `memberCount=${item.memberCount}`,
        `role=${item.role}`,
      ]
      if (item.avatar) query.push(`avatar=${encodeURIComponent(item.avatar)}`)
      if (item.description) query.push(`desc=${encodeURIComponent(item.description)}`)
      uni.navigateTo({ url: `/pages/circle/feed/feed?${query.join('&')}` })
    }

    const openCreate = () => {
      createOpen.value = true
    }

    const onCreated = (result: ICreateCircleRes) => {
      circleBusiness.upsertAfterCreate(result)
      useCircleStore().loadFromLocal()
      showToast('圈子创建成功')
      uni.navigateTo({
        url: `/pages/circle/feed/feed?circleId=${encodeURIComponent(result.circleId)}&name=${encodeURIComponent(result.name)}&role=1`,
      })
      void reload()
    }

    onMounted(() => {
      void reload()
    })

    return {
      list,
      loading,
      refreshing,
      createOpen,
      subtitle,
      openCircle,
      openCreate,
      onCreated,
      onRefresh,
      loadMore,
      goBack: () => uni.navigateBack(),
    }
  },
}
</script>

<style lang="less" scoped>
.circle-page {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.spinner {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 125, 69, 0.2);
  border-top-color: #ff7d45;
  animation: circle-spin 0.8s linear infinite;
}

@keyframes circle-spin {
  to {
    transform: rotate(360deg);
  }
}

.empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 64rpx;
  text-align: center;

  .empty-icon {
    width: 96rpx;
    height: 96rpx;
  }

  .empty-title {
    margin-top: 32rpx;
    font-size: 32rpx;
    font-weight: 600;
    color: #2d3436;
  }

  .empty-desc {
    margin-top: 16rpx;
    font-size: 26rpx;
    line-height: 1.5;
    color: #636e72;
  }
}

.scroll {
  flex: 1;
  min-height: 0;
  height: 100%;
}

.list {
  padding: 16rpx 0;
}

.item {
  position: relative;
  display: flex;
  align-items: center;
  padding: 8rpx 32rpx;

  & + .item::before {
    content: '';
    position: absolute;
    top: 0;
    left: 144rpx;
    right: 0;
    height: 1rpx;
    background: #ebeef5;
  }

  &:active {
    background: rgba(0, 0, 0, 0.02);
  }

  .avatar {
    width: 88rpx;
    height: 88rpx;
    border-radius: 16rpx;
    margin-right: 24rpx;
    flex-shrink: 0;
    overflow: hidden;
    background: #f1f2f6;

    .avatar-img {
      width: 100%;
      height: 100%;
      display: block;
    }
  }

  .info {
    flex: 1;
    min-width: 0;
    overflow: hidden;
  }

  .name {
    display: block;
    font-size: 30rpx;
    font-weight: 500;
    line-height: 1.4;
    color: #2d3436;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .sub {
    display: block;
    margin-top: 4rpx;
    font-size: 24rpx;
    line-height: 1.4;
    color: #636e72;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .arrow {
    width: 32rpx;
    height: 32rpx;
    margin-left: 24rpx;
    flex-shrink: 0;
  }
}

.fab {
  position: absolute;
  right: 40rpx;
  bottom: 40rpx;
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #e86835 0%, #d55a2b 100%);
  box-shadow: 0 8rpx 24rpx rgba(232, 104, 53, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  transition: all 0.2s ease;

  &:active {
    transform: scale(0.95);
  }

  .fab-icon {
    width: 40rpx;
    height: 40rpx;
  }
}
</style>
