<template>
  <BeaverLayout title="帖子详情" :show-back="true" :scrollable="false" @back="goBack">
    <scroll-view v-if="detail" scroll-y class="scroll">
      <view class="card">
        <view class="head">
          <BeaverImage
            v-if="detail.avatar"
            :file-name="detail.avatar"
            mode="aspectFill"
            image-class="avatar"
          />
          <view v-else class="avatar ph" />
          <view class="meta">
            <text class="name">{{ detail.userName }}</text>
            <text class="time">{{ detail.createdAt }}</text>
          </view>
        </view>
        <text v-if="detail.title" class="title">{{ detail.title }}</text>
        <text class="content">{{ detail.content }}</text>
        <view v-if="detail.files?.length" class="imgs">
          <BeaverImage
            v-for="(f, i) in detail.files"
            :key="i"
            :file-name="f.fileKey"
            mode="aspectFill"
            image-class="thumb"
          />
        </view>
        <view class="like" @click="toggleLike">
          <text>{{ detail.isLiked ? '已赞' : '点赞' }} · {{ detail.likeCount }}</text>
        </view>
      </view>
      <view class="comments">
        <text class="section">评论 · {{ comments.length }}</text>
        <view v-for="c in comments" :key="c.commentId" class="comment">
          <text class="c-name">{{ c.userName }}：</text>
          <text>{{ c.content }}</text>
        </view>
        <view v-if="!comments.length" class="empty">暂无评论</view>
      </view>
    </scroll-view>
    <view v-else class="center">加载中...</view>
    <view v-if="detail" class="composer">
      <input v-model="commentText" class="input" placeholder="写评论..." />
      <view class="send" @click="sendComment">发送</view>
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import {
  createCircleCommentApi,
  getCircleCommentListApi,
  getPostDetailApi,
  likePostApi,
} from '@/api/circle'
import type { ICircleCommentItem, IGetPostDetailRes } from '@/types/api/circle'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'CirclePostDetail',
  components: { BeaverLayout, BeaverImage },
  setup() {
    const postId = ref('')
    const detail = ref<IGetPostDetailRes | null>(null)
    const comments = ref<ICircleCommentItem[]>([])
    const commentText = ref('')

    const loadComments = async () => {
      if (!postId.value) return
      const res = await getCircleCommentListApi(postId.value, 1, 50)
      if (res.code === 0 && res.result?.list) {
        comments.value = res.result.list
      }
    }

    const load = async () => {
      if (!postId.value) return
      const res = await getPostDetailApi(postId.value)
      if (res.code === 0 && res.result) {
        detail.value = res.result
        if (res.result.comments?.length) {
          comments.value = res.result.comments
        } else {
          await loadComments()
        }
      }
    }

    onLoad((query) => {
      postId.value = (query?.postId as string) || ''
      void load()
    })

    const toggleLike = async () => {
      if (!detail.value) return
      const next = !detail.value.isLiked
      const res = await likePostApi(detail.value.postId, next)
      if (res.code === 0) {
        detail.value.isLiked = next
        detail.value.likeCount += next ? 1 : -1
      }
    }

    const sendComment = async () => {
      const text = commentText.value.trim()
      if (!text || !postId.value) return
      const res = await createCircleCommentApi({ postId: postId.value, content: text })
      if (res.code === 0) {
        commentText.value = ''
        showToast('已发送')
        await loadComments()
        if (detail.value) {
          detail.value.commentCount += 1
        }
      }
    }

    return {
      detail,
      comments,
      commentText,
      toggleLike,
      sendComment,
      goBack: () => uni.navigateBack(),
    }
  },
}
</script>

<style lang="less" scoped>
.scroll {
  height: calc(100vh - 88px - 100rpx);
}

.center {
  padding: 80rpx;
  text-align: center;
  color: #636e72;
}

.card {
  background: #fff;
  margin: 24rpx;
  padding: 24rpx;
  border-radius: 16rpx;

  .head {
    display: flex;
    align-items: center;
    margin-bottom: 16rpx;

    .avatar {
      width: 72rpx;
      height: 72rpx;
      border-radius: 50%;
      margin-right: 16rpx;

      &.ph {
        background: #eee;
      }
    }

    .name {
      display: block;
      font-size: 28rpx;
      font-weight: 500;
    }

    .time {
      font-size: 22rpx;
      color: #636e72;
    }
  }

  .title {
    display: block;
    font-size: 32rpx;
    font-weight: 600;
    margin-bottom: 12rpx;
  }

  .content {
    font-size: 28rpx;
    line-height: 1.5;
  }

  .imgs {
    display: flex;
    flex-wrap: wrap;
    gap: 8rpx;
    margin-top: 16rpx;

    .thumb {
      width: 200rpx;
      height: 200rpx;
      border-radius: 8rpx;
    }
  }

  .like {
    margin-top: 24rpx;
    font-size: 26rpx;
    color: #0984e3;
  }
}

.comments {
  margin: 0 24rpx 48rpx;
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;

  .section {
    font-weight: 600;
    display: block;
    margin-bottom: 16rpx;
  }

  .comment {
    font-size: 26rpx;
    padding: 12rpx 0;
    border-bottom: 1rpx solid #f0f0f0;

    .c-name {
      color: #0984e3;
    }
  }

  .empty {
    color: #636e72;
    font-size: 26rpx;
  }
}

.composer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 24rpx;
  background: #fff;
  border-top: 1rpx solid #eee;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));

  .input {
    flex: 1;
    background: #f5f6fa;
    border-radius: 12rpx;
    padding: 16rpx 20rpx;
    font-size: 28rpx;
  }

  .send {
    color: #0984e3;
    font-size: 28rpx;
  }
}
</style>