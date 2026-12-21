<template>
  <BeaverLayout title="朋友圈消息" :show-back="true" @back="goBack">
    <scroll-view scroll-y class="scroll" @scrolltolower="loadMore">
      <view v-if="loading && entries.length === 0" class="center">加载中...</view>
      <view v-else-if="entries.length === 0" class="center">暂无消息</view>
      <view v-else>
        <view
          v-for="entry in entries"
          :key="entry.eventId"
          class="row"
          @click="onTap(entry)"
        >
          <BeaverImage
            v-if="entry.avatar"
            :file-name="entry.avatar"
            mode="aspectFill"
            image-class="avatar"
          />
          <view v-else class="avatar ph" />
          <view class="body">
            <text class="name">{{ entry.name }}</text>
            <text class="title">{{ entry.title }}</text>
            <text v-if="entry.desc" class="desc">{{ entry.desc }}</text>
            <text class="time">{{ formatNotificationTime(entry.createdAt) }}</text>
          </view>
        </view>
        <view v-if="loadingMore" class="center more">加载中...</view>
      </view>
    </scroll-view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref, onMounted } from 'vue'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import { getInboxListApi, markReadByEventApi } from '@/api/notification'
import { userSyncApi } from '@/api/user'
import { userService } from '@/core/database/services/user/user'
import { useNotificationStore } from '@/pinia/notification/notification'
import {
  formatNotificationTime,
  toNotificationEntry,
  type INotificationEntry,
} from '@/core/business/notification/inbox'
import { refreshTabBarBadges } from '@/app/tabBar/tabBarBadge'

const PAGE_SIZE = 20
const CATEGORIES = ['moment']

export default {
  name: 'MomentMessages',
  components: { BeaverLayout, BeaverImage },
  setup() {
    const entries = ref<INotificationEntry[]>([])
    const loading = ref(false)
    const loadingMore = ref(false)
    const hasMore = ref(true)
    const cursor = ref(0)
    const notificationStore = useNotificationStore()

    const ensureUsers = async (fromUserIds: string[]) => {
      const need = [...new Set(fromUserIds.filter(id => id && !userService.get(id)))]
      if (!need.length) return
      const syncRes = await userSyncApi({
        userVersions: need.map(userId => ({ userId, version: 0 })),
      })
      if (syncRes.code === 0 && syncRes.result?.users?.length) {
        userService.save(syncRes.result.users)
      }
    }

    const fetchPage = async () => {
      const res = await getInboxListApi({
        categories: CATEGORIES,
        limit: PAGE_SIZE,
        beforeId: cursor.value || undefined,
      })
      if (res.code !== 0) {
        throw new Error(res.msg || '加载失败')
      }
      const rows = res.result?.items || []
      const ids = rows.map(r => r.fromUserId).filter(Boolean) as string[]
      await ensureUsers(ids)
      const mapped = rows.map(toNotificationEntry)
      cursor.value = res.result?.nextCursor ?? cursor.value
      hasMore.value = res.result?.hasMore ?? false
      return mapped
    }

    const reload = async () => {
      loading.value = true
      cursor.value = 0
      hasMore.value = true
      try {
        entries.value = await fetchPage()
      } finally {
        loading.value = false
      }
    }

    const loadMore = async () => {
      if (!hasMore.value || loadingMore.value || loading.value) return
      loadingMore.value = true
      try {
        const mapped = await fetchPage()
        entries.value = [...entries.value, ...mapped]
      } finally {
        loadingMore.value = false
      }
    }

    onMounted(async () => {
      await reload()
      await notificationStore.markCategoryAsViewed('moment', true)
      refreshTabBarBadges()
    })

    const onTap = async (entry: INotificationEntry) => {
      if (!entry.isRead) {
        await markReadByEventApi({ eventId: entry.eventId })
      }
      const momentId = entry.actionRef?.trim()
      if (momentId) {
        uni.navigateTo({
          url: `/pages/moment/detail/detail?momentI=${momentId}`,
        })
      }
    }

    return {
      entries,
      loading,
      loadingMore,
      loadMore,
      onTap,
      formatNotificationTime,
      goBack: () => uni.navigateBack(),
    }
  },
}
</script>

<style lang="less" scoped>
.scroll {
  height: calc(100vh - 88px);
}

.center {
  padding: 80rpx;
  text-align: center;
  color: #636e72;

  &.more {
    padding: 24rpx;
  }
}

.row {
  display: flex;
  padding: 28rpx 32rpx;
  background: #fff;
  border-bottom: 1rpx solid #eee;

  .avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    margin-right: 24rpx;
    flex-shrink: 0;

    &.ph {
      background: #eee;
    }
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 8rpx;

    .name {
      font-size: 28rpx;
      font-weight: 500;
    }

    .title {
      font-size: 26rpx;
    }

    .desc {
      font-size: 24rpx;
      color: #636e72;
    }

    .time {
      font-size: 22rpx;
      color: #b2bec3;
    }
  }
}
</style>