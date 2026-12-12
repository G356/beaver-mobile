<template>
  <BeaverLayout :title="pageTitle" :show-back="true" @back="goBack">
    <view class="search-wrap">
      <input
        v-model="keyword"
        class="search-input"
        placeholder="搜索联系人"
        placeholder-class="ph"
      />
    </view>
    <scroll-view scroll-y class="list">
      <view v-if="loading" class="center">加载中...</view>
      <view
        v-for="item in filteredTargets"
        :key="item.id"
        class="row"
        @click="onPick(item)"
      >
        <BeaverImage
          v-if="item.avatar"
          :file-name="item.avatar"
          mode="aspectFill"
          image-class="avatar"
        />
        <view v-else class="avatar ph" />
        <text class="name">{{ item.name }}</text>
        <text class="tag">{{ item.forwardType === 2 ? '群' : '' }}</text>
      </view>
    </scroll-view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref, computed, onMounted } from 'vue'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import { useForwardStore } from '@/pinia/forward/forward'
import { useFriendStore } from '@/pinia/friend/friend'
import { useGroupStore } from '@/pinia/group/group'
import { useAppStore } from '@/pinia/app/app'
import { forwardMessageApi } from '@/api/chat'
import { showToast } from '@/component/ui/toast/index'
import { resolveGroupId } from '@/core/business/group/group'

interface IForwardTarget {
  id: string
  name: string
  avatar?: string
  forwardType: number
}

export default {
  name: 'ForwardPicker',
  components: { BeaverLayout, BeaverImage },
  setup() {
    const forwardStore = useForwardStore()
    const friendStore = useFriendStore()
    const groupStore = useGroupStore()
    const appStore = useAppStore()
    const keyword = ref('')
    const loading = ref(false)
    const executing = ref(false)

    const pageTitle = computed(() =>
      forwardStore.forwardMode === 2 ? '合并转发' : '逐条转发',
    )

    const targets = computed<IForwardTarget[]>(() => {
      const friends = friendStore.humanFriendList.map(f => ({
        id: f.userId,
        name: f.notice || f.nickname || f.userId,
        avatar: f.fileName,
        forwardType: 1,
      }))
      const groups = (groupStore.groupList || []).map(g => ({
        id: resolveGroupId(g.conversationId),
        name: g.title || g.conversationId,
        avatar: g.fileName,
        forwardType: 2,
      }))
      return [...friends, ...groups]
    })

    const filteredTargets = computed(() => {
      const q = keyword.value.trim()
      if (!q) return targets.value
      return targets.value.filter(t => t.name.includes(q))
    })

    onMounted(async () => {
      loading.value = true
      try {
        friendStore.loadFromLocal()
        await friendStore.refreshFromServer()
        groupStore.loadFromLocal()
        await appStore.refreshData()
      } finally {
        loading.value = false
      }
    })

    const onPick = async (item: IForwardTarget) => {
      if (executing.value || !forwardStore.messageIds.length) {
        showToast(forwardStore.messageIds.length ? '请稍候' : '没有可转发的消息', 2000, 'none')
        return
      }
      executing.value = true
      try {
        const res = await forwardMessageApi({
          messageIds: forwardStore.messageIds,
          targetId: item.id,
          forwardMode: forwardStore.forwardMode,
          forwardType: item.forwardType,
        })
        if (res.code === 0) {
          showToast('转发成功', 1500, 'success')
          forwardStore.reset()
          uni.navigateBack()
        } else {
          showToast(res.msg || '转发失败', 2000, 'none')
        }
      } finally {
        executing.value = false
      }
    }

    return {
      keyword,
      loading,
      pageTitle,
      filteredTargets,
      goBack: () => uni.navigateBack(),
      onPick,
    }
  },
}
</script>

<style lang="less" scoped>
.search-wrap {
  padding: 24rpx;
  background: #fff;

  .search-input {
    height: 72rpx;
    background: #f1f2f6;
    border-radius: 16rpx;
    padding: 0 24rpx;
    font-size: 28rpx;
  }

  .ph {
    color: #99a3ad;
  }
}

.list {
  height: calc(100vh - 200px);
  background: #fff;
}

.center {
  padding: 80rpx;
  text-align: center;
  color: #636e72;
}

.row {
  display: flex;
  align-items: center;
  padding: 24rpx 32rpx;
  border-bottom: 1rpx solid #f0f0f0;

  .avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 12rpx;
    margin-right: 24rpx;

    &.ph {
      background: #eee;
    }
  }

  .name {
    flex: 1;
    font-size: 30rpx;
    color: #2d3436;
  }

  .tag {
    font-size: 22rpx;
    color: #636e72;
  }
}
</style>