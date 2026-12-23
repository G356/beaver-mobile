<template>
  <BeaverLayout title="通知" :show-back="true" :scrollable="false" @back="goBack">
    <scroll-view
      scroll-y
      class="scroll"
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
      </view>
    </scroll-view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref, onMounted } from 'vue'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import { getValidListApi, valiFriendApi } from '@/api/friend'
import { getGroupJoinRequestListApi } from '@/api/group'
import { useGroupJoinRequestStore } from '@/pinia/group/groupJoinRequest'
import { useAppStore } from '@/pinia/app/app'
import { StorageUtil } from '@/utils/storage/storageUtil'
import {
  formatNotificationTime,
  type INotificationEntry,
} from '@/core/business/notification/inbox'
import { showToast } from '@/component/ui/toast/index'
import { refreshTabBarBadges } from '@/app/tabBar/tabBarBadge'
import type { IFriendValidInfo } from '@/types/ajax/friend'
import type { IGroupJoinRequestItem } from '@/types/ajax/group'

const APPLY_LIST_LIMIT = 1000

const toMs = (timestamp: number) => (timestamp > 0 && timestamp < 1e12 ? timestamp * 1000 : timestamp)

const fromFriend = (row: IFriendValidInfo): INotificationEntry => {
  const pendingReceive = row.flag === 'receive' && row.status === 0
  let title = '请求加你为好友'
  if (row.flag === 'send') {
    if (row.status === 1) title = '对方通过了你的好友申请'
    else if (row.status === 2) title = '对方拒绝了你的好友申请'
    else title = '等待对方验证'
  } else if (row.status === 1) {
    title = '你已同意该好友申请'
  } else if (row.status === 2) {
    title = '你已拒绝该好友申请'
  }
  return {
    eventId: `friend:${row.verifyId}`,
    eventType: 'friend_verify',
    category: 'social',
    title,
    desc: row.message || '',
    name: row.nickName || '',
    avatar: row.avatar || '',
    groupId: '',
    createdAt: toMs(row.createdAt || 0),
    isRead: true,
    action: pendingReceive ? 'friendVerify' : undefined,
    actionRef: pendingReceive ? row.verifyId : '',
  }
}

const fromGroup = (row: IGroupJoinRequestItem, currentUserId: string): INotificationEntry => {
  const isApplicant = row.applicantId === currentUserId
  const pendingHandle = !isApplicant && row.status === 0
  const groupName = row.groupName || ''
  let title = groupName ? `申请加入群聊「${groupName}」` : '申请加入你管理的群聊'
  if (isApplicant) {
    if (row.status === 1) title = groupName ? `入群申请已通过（${groupName}）` : '入群申请已通过'
    else if (row.status === 2) title = groupName ? `入群申请已拒绝（${groupName}）` : '入群申请已拒绝'
    else title = groupName ? `等待「${groupName}」审核` : '等待群管理员审核'
  } else if (row.status === 1) {
    title = groupName ? `已同意加入「${groupName}」` : '已同意该入群申请'
  } else if (row.status === 2) {
    title = groupName ? `已拒绝加入「${groupName}」` : '已拒绝该入群申请'
  }
  return {
    eventId: `group:${row.requestId}`,
    eventType: 'group_join_request',
    category: 'group',
    title,
    desc: row.message || '',
    name: isApplicant ? (groupName || '群聊') : (row.applicantName || ''),
    avatar: isApplicant ? '' : (row.applicantAvatar || ''),
    groupId: row.groupId,
    createdAt: toMs(row.createdAt || 0),
    isRead: true,
    action: pendingHandle ? 'groupJoin' : undefined,
    actionRef: pendingHandle ? String(row.requestId) : '',
  }
}

export default {
  name: 'NotificationInbox',
  components: { BeaverLayout, BeaverImage },
  setup() {
    const entries = ref<INotificationEntry[]>([])
    const loading = ref(false)
    const error = ref('')
    const processingId = ref('')
    const groupJoinRequestStore = useGroupJoinRequestStore()
    const appStore = useAppStore()

    const reload = async () => {
      loading.value = true
      error.value = ''
      try {
        const [friendRes, groupRes] = await Promise.all([
          getValidListApi({ page: 1, limit: APPLY_LIST_LIMIT }),
          getGroupJoinRequestListApi({ page: 1, limit: APPLY_LIST_LIMIT }),
        ])
        if (friendRes.code !== 0) {
          throw new Error(friendRes.msg || '加载好友申请失败')
        }
        if (groupRes.code !== 0) {
          throw new Error(groupRes.msg || '加载入群申请失败')
        }
        const currentUserId = StorageUtil.getString('userId')
        const friendItems = (friendRes.result?.list || []).map(fromFriend)
        const groupItems = (groupRes.result?.list || []).map(row => fromGroup(row, currentUserId))
        entries.value = [...friendItems, ...groupItems].sort((a, b) => b.createdAt - a.createdAt)
      } catch (e) {
        error.value = e instanceof Error ? e.message : '加载失败'
      } finally {
        loading.value = false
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
          await appStore.refreshData()
          await reload()
          refreshTabBarBadges()
        }
      } finally {
        processingId.value = ''
      }
    }

    const onRowTap = (entry: INotificationEntry) => {
      if (entry.groupId && entry.eventType === 'group_join_request') {
        uni.navigateTo({ url: `/pages/chat/detail/detail?id=group_${entry.groupId}` })
      }
    }

    const goBack = () => uni.navigateBack()

    onMounted(async () => {
      refreshTabBarBadges()
      await reload()
    })

    return {
      entries,
      loading,
      error,
      processingId,
      reload,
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
