<template>
  <BeaverLayout title="通话" :show-back="true" @back="goBack">
    <view v-if="loading" class="center">加载中...</view>
    <view v-else-if="!list.length" class="center muted">暂无通话记录</view>
    <scroll-view v-else scroll-y class="scroll">
      <view v-for="row in list" :key="row.id" class="row" @click="openRoom(row)">
        <view class="main">
          <text class="name">{{ displayName(row) }}</text>
          <text class="sub">{{ row.callType === 'video' ? '视频' : '语音' }} · {{ formatTime(row.startTime) }}</text>
        </view>
        <text v-if="row.isMissed" class="missed">未接</text>
        <text v-else-if="row.duration" class="dur">{{ row.duration }}秒</text>
      </view>
    </scroll-view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref, onMounted } from 'vue'
import BeaverLayout from '@/component/layout/layout.vue'
import { getCallHistoryApi, type ICallHistoryItem } from '@/api/call'

export default {
  name: 'CallsListPage',
  components: { BeaverLayout },
  setup() {
    const loading = ref(true)
    const list = ref<ICallHistoryItem[]>([])

    const goBack = () => uni.navigateBack()

    const load = async () => {
      loading.value = true
      try {
        const res = await getCallHistoryApi()
        if (res.code === 0 && Array.isArray(res.result)) {
          list.value = res.result
        }
      } finally {
        loading.value = false
      }
    }

    const displayName = (row: ICallHistoryItem) => {
      if (row.isIncoming) return row.callerName || '来电'
      return row.receiverName || row.callerName || '通话'
    }

    const formatTime = (iso?: string) => {
      if (!iso) return ''
      const d = new Date(iso)
      if (Number.isNaN(d.getTime())) return iso
      return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${d.getMinutes().toString().padStart(2, '0')}`
    }

    const openRoom = (row: ICallHistoryItem) => {
      uni.showToast({ title: '请从会话内发起通话', icon: 'none' })
    }

    onMounted(() => void load())

    return { loading, list, goBack, displayName, formatTime, openRoom }
  },
}
</script>

<style lang="less" scoped>
.center {
  padding: 80rpx 32rpx;
  text-align: center;
  font-size: 28rpx;
  color: #636e72;
}

.muted {
  color: #b2bec3;
}

.scroll {
  height: calc(100vh - 88px);
}

.row {
  display: flex;
  align-items: center;
  padding: 28rpx 32rpx;
  border-bottom: 2rpx solid #f1f2f6;
}

.main {
  flex: 1;
  min-width: 0;
}

.name {
  font-size: 30rpx;
  color: #2d3436;
}

.sub {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #b2bec3;
}

.missed {
  font-size: 24rpx;
  color: #ff5252;
}

.dur {
  font-size: 24rpx;
  color: #636e72;
}
</style>