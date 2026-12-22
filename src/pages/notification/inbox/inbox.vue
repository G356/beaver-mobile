<template>
  <BeaverLayout title="通知" :show-back="true" :scrollable="false" @back="goBack">
    <scroll-view
      scroll-y
      class="scroll"
      @scrolltolower="loadMore"
    >
      <view v-if="loading && entries.length === 0" class="center">加载中...</view>
      <view v-else-if="error && entries.length === 0" class="center error">
        <text>{{ error }}</text>
        <view class="retry" @click="reload">重试</view>
      </view>
      <view v-else-if="entries.length === 0" class="center">暂无通知</view>
      <view v-else>
        <view
          v-for="entry in entries"
          :key="entry.eventId"
          class="row"
          @click="onRowTap(entry)"
        >
          <view class="avatar-wrap">
            <BeaverImage
              v-if="entry.avatar"
              :file-name="entry.avatar"
              mode="aspectFill"
              image-class="avatar"
            />
            <view v-else class="avatar placeholder" />
            <view v-if="!entry.isRead" class="dot" />
          </view>
          <view class="body">
            <view class="top">
              <text class="name">{{ entry.name || '通知' }}</text>
              <text class="time">{{ formatNotificationTime(entry.createdAt) }}</text>
            </view>
            <text class="title">{{ entry.title }}</text>
            <text v-if="entry.desc" class="desc">{{ entry.desc }}</text>
            <view v-if="entry.action && entry.actionRef" class="actions">
              <view
                v-if="processingId === entry.eventId"
                class="processing"
              >处理中...</view>
              <template v-else>
                <view class="btn primary" @click.stop="handleAction(entry, true)">同意</view>
                <view class="btn" @click.stop="handleAction(entry, false)">拒绝</view>
              </template>
            </view>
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
import { valiFriendApi } from '@/api/friend'
import { useGroupJoinRequestStore } from '@/pinia/group/groupJoinRequest'
import { useAppStore } from '@/pinia/app/app'
import { useNotificationStore } from '@/pinia/notification/notification'
import { userSyncApi } from '@/api/user'
import { userService } from '@/core/database/services/user/user'
import {
  toNotificationEntry,
  formatNotificationTime,
  type INotificationEntry,
} from '@/core/business/notification/inbox'
import { showToast } from '@/component/ui/toast/index'
import { refreshTabBarBadges } from '@/app/tabBar/tabBarBadge'

const PAGE_SIZE = 20
const CATEGORIES = ['social', 'group']

export default {
  name: 'NotificationInbox',
  components: { BeaverLayout, BeaverImage },
  setup() {
    const entries = ref<INotificationEntry[]>([])
    const loading = ref(false)
    const loadingMore = ref(false)
    const hasMore = ref(true)
    const cursor = ref(0)
    const error = ref('')
    const processingId = ref('')
    const groupJoinRequestStore = useGroupJoinRequestStore()
    const appStore = useAppStore()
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
      error.value = ''
      cursor.value = 0
      hasMore.value = true
      try {
        entries.value = await fetchPage()
      } catch (e) {
        error.value = e instanceof Error ? e.message : '加载失败'
      } finally {
        loading.value = false
      }
    }

    const loadMore = async () => {
      if (!hasMore.value || loadingMore.value || loading.value) return
      loadingMore.value = true
      try {
        const page = await fetchPage()
        entries.value = [...entries.value, ...page]
      } catch {
        showToast('加载更多失败', 2000, 'none')
      } finally {
        loadingMore.value = false
      }
    }

    const handleAction = async (entry: INotificationEntry, approve: boolean) => {
      if (processingId.value) return
      processingId.value = entry.eventId
      const status = approve ? 1 : 2
      try {
        let ok = false
        if (entry.action === 'friendVerify') {
          const res = await valiFriendApi({ verifyId: entry.actionRef, status })
          ok = res.code === 0
          if (!ok) showToast(res.msg || '操作失败', 2000, 'none')
        } else if (entry.action === 'groupJoin') {
          const requestId = Number(entry.actionRef)
          if (!Number.isFinite(requestId)) {
            showToast('申请已失效', 2000, 'none')
          } else {
            const res = await groupJoinRequestStore.handleJoinRequest('', requestId, status as 1 | 2)
            ok = res.code === 0
          }
        }
        if (ok) {
          await markReadByEventApi({ eventId: entry.eventId })
          entries.value = entries.value.map(item =>
            item.eventId === entry.eventId
              ? {
                ...item,
                title: approve ? '你已同意该申请' : '你已拒绝该申请',
                isRead: true,
                action: undefined,
                actionRef: '',
              }
              : item,
          )
          await appStore.refreshData()
        }
      } finally {
        processingId.value = ''
      }
    }

    const onRowTap = (entry: INotificationEntry) => {
      if (entry.groupId) {
        uni.navigateTo({ url: `/pages/chat/detail/detail?id=group_${entry.groupId}` })
      }
    }

    const goBack = () => uni.navigateBack()

    onMounted(async () => {
      await notificationStore.markCategoryAsViewed('social', true)
      await notificationStore.markCategoryAsViewed('group', true)
      refreshTabBarBadges()
      await reload()
    })

    return {
      entries,
      loading,
      loadingMore,
      error,
      processingId,
      reload,
      loadMore,
      handleAction,
      onRowTap,
      goBack,
      formatNotificationTime,
    }
  },
}
</script>

<style lang="less" scoped>
.scroll {
  height: calc(100vh - 88px);
  background: #fff;
}

.center {
  text-align: center;
  padding: 80rpx 32rpx;
  color: #636e72;
  font-size: 28rpx;

  &.error {
    color: #ff5252;
  }

  &.more {
    padding: 32rpx;
  }
}

.retry {
  margin-top: 24rpx;
  color: #ff7d45;
}

.row {
  display: flex;
  padding: 28rpx 32rpx;
  border-bottom: 1rpx solid #ebeef5;
}

.avatar-wrap {
  position: relative;
  margin-right: 24rpx;

  .avatar {
    width: 88rpx;
    height: 88rpx;
    border-radius: 44rpx;

    &.placeholder {
      background: #eee;
    }
  }

  .dot {
    position: absolute;
    top: 0;
    right: 0;
    width: 16rpx;
    height: 16rpx;
    background: #ff5252;
    border-radius: 50%;
    border: 2rpx solid #fff;
  }
}

.body {
  flex: 1;
  min-width: 0;

  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .name {
      font-size: 30rpx;
      font-weight: 500;
      color: #2d3436;
    }

    .time {
      font-size: 22rpx;
      color: #b2bec3;
    }
  }

  .title {
    display: block;
    margin-top: 8rpx;
    font-size: 26rpx;
    color: #636e72;
  }

  .desc {
    display: block;
    margin-top: 8rpx;
    font-size: 24rpx;
    color: #b2bec3;
  }

  .actions {
    display: flex;
    gap: 16rpx;
    margin-top: 16rpx;

    .btn {
      padding: 12rpx 28rpx;
      border-radius: 8rpx;
      font-size: 24rpx;
      border: 1rpx solid #dfe6e9;
      color: #636e72;

      &.primary {
        background: #ff7d45;
        border-color: #ff7d45;
        color: #fff;
      }
    }

    .processing {
      font-size: 24rpx;
      color: #b2bec3;
    }
  }
}
</style>