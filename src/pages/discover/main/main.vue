<template>
  <BeaverLayout title="发现" :show-back="false">
    <view v-if="loading" class="center">加载中…</view>
    <view v-else-if="!items.length" class="center empty">暂无发现内容</view>
    <scroll-view v-else scroll-y class="scroll">
      <view v-for="item in items" :key="item.id" class="tile" @click="openRoute(item.route)">
        <text class="tile-title">{{ item.title }}</text>
        <text class="tile-desc">{{ item.description }}</text>
      </view>
    </scroll-view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref, onMounted } from 'vue'
import BeaverLayout from '@/component/ui/layout/layout.vue'

interface IDiscoverItem {
  id: string
  title: string
  description: string
  route: string
}

export default {
  name: 'DiscoverMainPage',
  components: { BeaverLayout },
  setup() {
    const loading = ref(true)
    const items = ref<IDiscoverItem[]>([])

    onMounted(() => {
      // 对齐 Flutter DiscoverMainRepository：底栏已改工作台，列表为空
      items.value = []
      loading.value = false
    })

    const openRoute = (route: string) => {
      if (!route) return
      if (route.startsWith('/pages')) {
        uni.navigateTo({ url: route })
      }
    }

    return { loading, items, openRoute }
  },
}
</script>

<style lang="less" scoped>
.center {
  padding: 80rpx;
  text-align: center;
  color: #636e72;
}

.scroll {
  padding: 24rpx;
}

.tile {
  background: #fff;
  border: 1rpx solid #ebeef5;
  border-radius: 16rpx;
  padding: 28rpx 32rpx;
  margin-bottom: 16rpx;
}

.tile-title {
  font-size: 30rpx;
  font-weight: 500;
  color: #2d3436;
}

.tile-desc {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #b2bec3;
}
</style>