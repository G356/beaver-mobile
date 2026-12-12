<template>
  <BeaverLayout :title="circleName || '圈子'" :show-back="true" @back="goBack">
    <template #right>
      <view class="more-btn" @click="goSetting">
        <image src="@/static/img/chat/more.svg" class="more-icon" mode="aspectFit" />
      </view>
    </template>
    <view class="page-body">
      <scroll-view scroll-y class="scroll" @scrolltolower="loadMore">
        <view v-if="loading && posts.length === 0" class="center">加载中...</view>
        <view v-else-if="posts.length === 0" class="center">暂无帖子</view>
        <view v-else class="list">
          <view
            v-for="item in posts"
            :key="item.postId"
            class="card"
            @click="openPost(item.postId)"
          >
            <view class="head">
              <BeaverImage
                v-if="item.avatar"
                :file-name="item.avatar"
                mode="aspectFill"
                image-class="avatar"
              />
              <view v-else class="avatar ph" />
              <view class="meta">
                <text class="name">{{ item.userName }}</text>
                <text class="time">{{ formatPostTime(item.createdAt) }}</text>
              </view>
            </view>
            <text v-if="item.title" class="title">{{ item.title }}</text>
            <text v-if="item.content" class="content">{{ item.content }}</text>
            <view v-if="imageFiles(item).length" class="imgs" @click.stop>
              <BeaverImage
                v-for="(f, i) in imageFiles(item).slice(0, 9)"
                :key="i"
                :file-name="f.fileKey"
                mode="aspectFill"
                image-class="thumb"
              />
            </view>
            <view v-if="item.comments?.length" class="preview-comments" @click.stop>
              <view v-for="c in item.comments.slice(0, 3)" :key="c.commentId" class="pc-row">
                <text class="pc-name">{{ c.userName }}：</text>
                <text class="pc-text">{{ c.content }}</text>
              </view>
            </view>
            <view class="divider" />
            <view class="actions" @click.stop>
              <view class="act" @click="toggleLike(item)">
                <image
                  :src="item.isLiked ? '/static/img/moment/like.svg' : '/static/img/moment/like-unliked.svg'"
                  class="act-icon"
                />
                <text :class="{ liked: item.isLiked }">{{ item.likeCount }}</text>
              </view>
              <view class="act" @click="openPost(item.postId)">
                <text class="comment-ico">💬</text>
                <text>{{ item.commentCount || '评论' }}</text>
              </view>
            </view>
          </view>
        </view>
      </scroll-view>
      <view v-if="canPost" class="fab" @click="goPost">
        <text class="fab-plus">✎</text>
      </view>
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import { getPostListApi, likePostApi } from '@/api/circle'
import type { ICirclePostItem } from '@/types/api/circle'

export default {
  name: 'CircleFeed',
  components: { BeaverLayout, BeaverImage },
  setup() {
    const circleId = ref('')
    const circleName = ref('')
    const role = ref(0)
    const posts = ref<ICirclePostItem[]>([])
    const loading = ref(false)
    const page = ref(1)
    const hasMore = ref(true)

    const canPost = computed(() => role.value > 0)

    const formatPostTime = (iso: string) => {
      if (!iso) return ''
      const dt = new Date(iso)
      if (Number.isNaN(dt.getTime())) return iso
      const diff = Date.now() - dt.getTime()
      const min = Math.floor(diff / 60000)
      if (min < 60) return `${min <= 0 ? 1 : min}分钟前`
      const h = Math.floor(min / 60)
      if (h < 24) return `${h}小时前`
      const d = Math.floor(h / 24)
      if (d < 30) return `${d}天前`
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
    }

    const imageFiles = (item: ICirclePostItem) =>
      (item.files || []).filter(f => f.type === 2)

    const load = async () => {
      if (!circleId.value || !hasMore.value) return
      loading.value = true
      try {
        const res = await getPostListApi(circleId.value, page.value, 20)
        if (res.code === 0) {
          const rows = res.result?.list || []
          posts.value = page.value === 1 ? rows : [...posts.value, ...rows]
          hasMore.value = rows.length >= 20
        }
      } finally {
        loading.value = false
      }
    }

    const loadMore = () => {
      if (!hasMore.value || loading.value) return
      page.value += 1
      void load()
    }

    onLoad((query) => {
      circleId.value = (query?.circleId as string) || ''
      circleName.value = decodeURIComponent((query?.name as string) || '')
      role.value = Number(query?.role || 0)
      page.value = 1
      hasMore.value = true
      void load()
    })

    const goPost = () => {
      uni.navigateTo({
        url: `/pages/circle/post/post?circleId=${encodeURIComponent(circleId.value)}`,
      })
    }

    const goSetting = () => {
      uni.navigateTo({
        url: `/pages/circle/setting/setting?circleId=${encodeURIComponent(circleId.value)}`,
      })
    }

    const openPost = (postId: string) => {
      uni.navigateTo({
        url: `/pages/circle/detail/detail?postId=${encodeURIComponent(postId)}`,
      })
    }

    const toggleLike = async (item: ICirclePostItem) => {
      const next = !item.isLiked
      const res = await likePostApi(item.postId, next)
      if (res.code === 0) {
        item.isLiked = next
        item.likeCount += next ? 1 : -1
      }
    }

    return {
      circleName,
      posts,
      loading,
      canPost,
      loadMore,
      formatPostTime,
      imageFiles,
      goBack: () => uni.navigateBack(),
      goPost,
      goSetting,
      openPost,
      toggleLike,
    }
  },
}
</script>

<style lang="less" scoped>
.page-body {
  position: relative;
  height: calc(100vh - 88px);
}

.scroll {
  height: 100%;
  background: #f9fafb;
}

.center {
  padding: 80rpx;
  text-align: center;
  color: #636e72;
}

.more-btn {
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;

  .more-icon {
    width: 44rpx;
    height: 44rpx;
  }
}

.list {
  padding: 24rpx;
}

.card {
  background: #fff;
  margin-bottom: 24rpx;
  padding: 32rpx;
  border-radius: 16rpx;
  border: 1rpx solid #ebeef5;

  .head {
    display: flex;
    align-items: center;
    margin-bottom: 24rpx;

    .avatar {
      width: 72rpx;
      height: 72rpx;
      border-radius: 50%;
      margin-right: 20rpx;

      &.ph {
        background: #eee;
      }
    }

    .name {
      display: block;
      font-size: 28rpx;
      font-weight: 500;
      color: #2d3436;
    }

    .time {
      font-size: 24rpx;
      color: #636e72;
    }
  }

  .title {
    display: block;
    font-size: 30rpx;
    font-weight: 600;
    color: #2d3436;
    margin-bottom: 16rpx;
  }

  .content {
    font-size: 28rpx;
    color: #2d3436;
    line-height: 1.6;
  }

  .imgs {
    display: flex;
    flex-wrap: wrap;
    gap: 8rpx;
    margin-top: 20rpx;

    .thumb {
      width: 200rpx;
      height: 200rpx;
      border-radius: 8rpx;
    }
  }

  .preview-comments {
    margin-top: 20rpx;
    padding: 12rpx 16rpx;
    background: #f8f9fa;
    border-radius: 16rpx;

    .pc-row {
      font-size: 24rpx;
      line-height: 1.5;
      margin-bottom: 8rpx;

      .pc-name {
        color: #576b95;
        font-weight: 500;
      }

      .pc-text {
        color: #333;
      }
    }
  }

  .divider {
    height: 1rpx;
    background: #ebeef5;
    margin: 24rpx 0 20rpx;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 40rpx;

    .act {
      display: flex;
      align-items: center;
      gap: 12rpx;
      font-size: 26rpx;
      color: #636e72;

      .act-icon {
        width: 32rpx;
        height: 32rpx;
      }

      .liked {
        color: #ff7d45;
      }

      .comment-ico {
        font-size: 28rpx;
      }
    }
  }
}

.fab {
  position: absolute;
  right: 32rpx;
  bottom: 48rpx;
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: #ff7d45;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6rpx 20rpx rgba(255, 125, 69, 0.35);

  .fab-plus {
    color: #fff;
    font-size: 40rpx;
  }
}
</style>