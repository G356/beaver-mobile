<template>
  <BeaverLayout title="表情商店" :show-back="true">
    <view v-if="loading" class="center">加载中…</view>
    <view v-else-if="!packages.length" class="center muted">暂无表情包</view>
    <scroll-view v-else scroll-y class="grid-scroll">
      <view class="grid">
        <view
          v-for="item in packages"
          :key="item.packageId"
          class="card"
        >
          <image class="cover" :src="coverUrl(item.coverFile)" mode="aspectFill" />
          <view v-if="item.type === 'official'" class="tag">官方</view>
          <view class="meta">
            <text class="title">{{ item.title }}</text>
            <text class="sub">{{ item.emojiCount }} 个表情</text>
            <view class="btn" @click.stop="toggleFavorite(item)">
              {{ item.isCollected ? '已订阅' : '订阅' }}
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref, onMounted } from 'vue'
import BeaverLayout from '@/component/layout/layout.vue'
import { getEmojiPackagesApi, updateFavoriteEmojiPackageApi } from '@/api/emoji'
import { previewOnlineFileApi } from '@/api/file'
import type { IEmojiPackageItem } from '@/types/ajax/emoji'
import { showToast } from '@/component/toast'

export default {
  name: 'EmojiShopPage',
  components: { BeaverLayout },
  setup() {
    const loading = ref(true)
    const packages = ref<IEmojiPackageItem[]>([])

    const coverUrl = (file: string) => {
      if (!file) return ''
      return file.startsWith('http') ? file : previewOnlineFileApi(file)
    }

    const load = async () => {
      loading.value = true
      try {
        const res = await getEmojiPackagesApi({ page: 1, size: 50 })
        if (res.code === 0) {
          packages.value = res.result?.list || []
        }
      } finally {
        loading.value = false
      }
    }

    const toggleFavorite = async (item: IEmojiPackageItem) => {
      const type = item.isCollected ? 'unfavorite' : 'favorite'
      const res = await updateFavoriteEmojiPackageApi({ packageId: item.packageId, type })
      if (res.code === 0) {
        item.isCollected = !item.isCollected
        showToast(item.isCollected ? '订阅成功' : '已取消订阅', 2000, 'success')
      } else {
        showToast(res.msg || '操作失败', 2000, 'none')
      }
    }

    onMounted(() => {
      void load()
    })

    return { loading, packages, coverUrl, toggleFavorite }
  },
}
</script>

<style lang="less" scoped>
.center {
  padding: 120rpx 0;
  text-align: center;
  color: #636e72;

  &.muted {
    color: #b2bec3;
  }
}

.grid-scroll {
  height: calc(100vh - 88px);
}

.grid {
  display: flex;
  flex-wrap: wrap;
  padding: 24rpx;
  gap: 24rpx;
}

.card {
  position: relative;
  width: calc(50% - 12rpx);
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.06);
}

.cover {
  width: 100%;
  height: 260rpx;
  background: #f1f2f6;
}

.tag {
  position: absolute;
  top: 12rpx;
  right: 12rpx;
  padding: 4rpx 12rpx;
  font-size: 20rpx;
  color: #fff;
  background: #ff7d45;
  border-radius: 8rpx;
}

.meta {
  padding: 16rpx 20rpx 20rpx;

  .title {
    display: block;
    font-size: 28rpx;
    font-weight: 600;
    color: #2d3436;
  }

  .sub {
    display: block;
    margin-top: 8rpx;
    font-size: 22rpx;
    color: #b2bec3;
  }

  .btn {
    margin-top: 16rpx;
    line-height: 56rpx;
    text-align: center;
    font-size: 24rpx;
    color: #ff7d45;
    border: 1rpx solid #ff7d45;
    border-radius: 28rpx;
  }
}
</style>