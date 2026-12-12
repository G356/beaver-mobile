<template>
  <beaver-layout title="动态详情" :show-back="true" :show-header="true">
    <scroll-view v-if="moment" scroll-y class="scroll">
      <view class="header">
        <beaver-image :file-name="moment.fileName" mode="aspectFill" image-class="avatar" />
        <view class="meta">
          <text class="name">{{ moment.userName }}</text>
          <text class="time">{{ formatTime(moment.createdAt) }}</text>
        </view>
      </view>
      <view v-if="moment.content" class="content">{{ moment.content }}</view>
      <view v-if="moment.files?.length" class="imgs">
        <beaver-image
          v-for="(file, i) in moment.files"
          :key="i"
          :file-name="file.fileName"
          mode="aspectFill"
          image-class="thumb"
        />
      </view>
      <view class="like-row" @click="toggleLike">
        <text>{{ liked ? '已赞' : '点赞' }} · {{ moment.likes?.length || 0 }}</text>
      </view>
      <view class="comments">
        <text class="section">评论</text>
        <view v-for="c in comments" :key="c.id" class="row">
          <text class="c-user">{{ c.userName }}：</text>
          <text>{{ c.content }}</text>
        </view>
      </view>
      <view class="composer">
        <input v-model="commentText" class="input" placeholder="写评论..." />
        <view class="send" @click="sendComment">发送</view>
      </view>
    </scroll-view>
    <view v-else class="center">加载中...</view>
  </beaver-layout>
</template>

<script lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import {
  addMomentCommentApi,
  getMomentCommentsApi,
  getMomentInfoApi,
  likeMomentApi,
} from '@/api/moment'
import type { IMomentCommentModel, IMomentModel } from '@/types/ajax/moment'
import { useUserStore } from '@/pinia/user/user'
import { formatTime } from '@/utils/time/time'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'MomentDetail',
  components: { BeaverLayout, BeaverImage },
  setup() {
    const momentId = ref(0)
    const moment = ref<IMomentModel | null>(null)
    const comments = ref<IMomentCommentModel[]>([])
    const commentText = ref('')
    const userStore = useUserStore()

    const liked = computed(() => {
      const uid = userStore.userInfo.userId
      return moment.value?.likes?.some(l => l.userId === uid) ?? false
    })

    const load = async () => {
      const res = await getMomentInfoApi({ momentId: momentId.value })
      if (res.code === 0 && res.result?.moment) {
        moment.value = res.result.moment
        comments.value = res.result.moment.comments || []
      }
      const cr = await getMomentCommentsApi({ momentId: momentId.value, page: 1, limit: 50 })
      if (cr.code === 0 && cr.result?.list?.length) {
        comments.value = cr.result.list
      }
    }

    onLoad((query) => {
      momentId.value = Number(query?.momentId || 0)
      void load()
    })

    const toggleLike = async () => {
      if (!moment.value) return
      const next = !liked.value
      const res = await likeMomentApi({ momentId: moment.value.id, status: next })
      if (res.code === 0) {
        void load()
      }
    }

    const sendComment = async () => {
      const text = commentText.value.trim()
      if (!text || !moment.value) return
      const res = await addMomentCommentApi({ momentId: moment.value.id, content: text })
      if (res.code === 0) {
        commentText.value = ''
        showToast('已评论')
        void load()
      }
    }

    return {
      moment,
      comments,
      commentText,
      liked,
      formatTime,
      toggleLike,
      sendComment,
    }
  },
}
</script>

<style lang="less" scoped>
.scroll {
  height: calc(100vh - 88px);
  padding: 24rpx;
  box-sizing: border-box;
}

.center {
  padding: 80rpx;
  text-align: center;
  color: #636e72;
}

.header {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;

  .avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    margin-right: 20rpx;
  }

  .name {
    display: block;
    font-size: 30rpx;
    font-weight: 500;
  }

  .time {
    font-size: 24rpx;
    color: #636e72;
  }
}

.content {
  font-size: 30rpx;
  line-height: 1.5;
  margin-bottom: 16rpx;
}

.imgs {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;

  .thumb {
    width: 200rpx;
    height: 200rpx;
    border-radius: 8rpx;
  }
}

.like-row {
  margin: 24rpx 0;
  color: #0984e3;
  font-size: 28rpx;
}

.comments {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;

  .section {
    font-weight: 600;
    display: block;
    margin-bottom: 16rpx;
  }

  .row {
    font-size: 26rpx;
    padding: 12rpx 0;
    border-bottom: 1rpx solid #f5f5f5;

    .c-user {
      color: #0984e3;
    }
  }
}

.composer {
  display: flex;
  align-items: center;
  margin-top: 24rpx;
  gap: 16rpx;

  .input {
    flex: 1;
    background: #fff;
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