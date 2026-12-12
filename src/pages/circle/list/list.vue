<template>
  <BeaverLayout title="圈子" :show-back="true" @back="goBack">
    <template #right>
      <view class="nav-actions">
        <text class="link" @click="goJoin">加入</text>
        <text class="link" @click="goCreate">创建</text>
      </view>
    </template>
    <scroll-view scroll-y class="scroll" @scrolltolower="loadMore">
      <view v-if="loading && list.length === 0" class="center">加载中...</view>
      <view v-else-if="list.length === 0" class="center">暂无圈子</view>
      <view v-else>
        <view v-for="item in list" :key="item.circleId" class="row" @click="openCircle(item)">
          <BeaverImage
            v-if="item.avatar"
            :file-name="item.avatar"
            mode="aspectFill"
            image-class="avatar"
          />
          <view v-else class="avatar placeholder" />
          <view class="info">
            <text class="name">{{ item.name }}</text>
            <text class="sub">{{ item.memberCount }} 成员</text>
          </view>
        </view>
      </view>
    </scroll-view>
    <createCircleDialog v-model="createOpen" @created="onCreated" />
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

export default {
  name: 'CircleList',
  components: { BeaverLayout, BeaverImage, createCircleDialog },
  setup() {
    const list = ref<ICircleListItem[]>([])
    const loading = ref(false)
    const page = ref(1)
    const createOpen = ref(false)

    const load = async () => {
      loading.value = true
      try {
        const res = await getMyCircleListApi(page.value, 30)
        if (res.code === 0) {
          const rows = res.result?.list || []
          list.value = page.value === 1 ? rows : [...list.value, ...rows]
        }
      } finally {
        loading.value = false
      }
    }

    const loadMore = () => {
      page.value += 1
      void load()
    }

    const openCircle = (item: ICircleListItem) => {
      uni.navigateTo({
        url: `/pages/circle/feed/feed?circleId=${encodeURIComponent(item.circleId)}&name=${encodeURIComponent(item.name)}&role=${item.role}`,
      })
    }

    const goCreate = () => {
      createOpen.value = true
    }
    const goJoin = () => uni.navigateTo({ url: '/pages/circle/join/join' })

    const onCreated = (result: ICreateCircleRes) => {
      showToast('创建成功')
      uni.navigateTo({
        url: `/pages/circle/feed/feed?circleId=${encodeURIComponent(result.circleId)}&name=${encodeURIComponent(result.name)}&role=1`,
      })
      page.value = 1
      void load()
    }

    onMounted(() => {
      void load()
    })

    return {
      list,
      loading,
      loadMore,
      openCircle,
      createOpen,
      goCreate,
      goJoin,
      onCreated,
      goBack: () => uni.navigateBack(),
    }
  },
}
</script>

<style lang="less" scoped>
.nav-actions {
  display: flex;
  gap: 20rpx;
  padding-right: 16rpx;

  .link {
    font-size: 26rpx;
    color: #0984e3;
  }
}

.scroll {
  height: calc(100vh - 88px);
}

.center {
  padding: 80rpx;
  text-align: center;
  color: #636e72;
}

.row {
  display: flex;
  align-items: center;
  padding: 28rpx 32rpx;
  border-bottom: 1rpx solid #ebeef5;
  background: #fff;

  .avatar {
    width: 88rpx;
    height: 88rpx;
    border-radius: 16rpx;
    margin-right: 24rpx;

    &.placeholder {
      background: #eee;
    }
  }

  .name {
    display: block;
    font-size: 30rpx;
    font-weight: 500;
  }

  .sub {
    font-size: 24rpx;
    color: #636e72;
  }
}
</style>