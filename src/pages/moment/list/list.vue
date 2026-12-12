<template>
  <beaver-layout
    :show-header="true"
    :title="'朋友圈'"
    :show-back="false"
    :show-background="false"
  >
    <view class="cover-header">
      <view class="cover-bg" />
      <view class="bell-wrap" @click.stop="goMomentMessages">
        <view class="bell-btn">
          <text class="bell-ico">🔔</text>
        </view>
        <view v-if="momentUnread > 0" class="bell-badge">
          <text>{{ momentBadgeText }}</text>
        </view>
      </view>
      <view class="profile-row">
        <text class="profile-name">{{ userStore.userInfo.nickName || '我' }}</text>
        <view class="profile-avatar">
          <beaver-image
            class="profile-avatar-img"
            :file-name="userStore.userInfo.fileName"
            mode="aspectFill"
          />
        </view>
      </view>
    </view>

    <view class="moment-list">
      <view
        class="moment-item"
        v-for="(item, index) in momentStore.momentList"
        :key="index"
        @click="openDetail(item)"
      >
        <view class="moment-header">
          <view class="user-avatar">
            <beaver-image class="user-avatar-img" :file-name="item.fileName" mode="aspectFill" />
          </view>
          <view class="user-info">
            <view class="user-name">{{ item.userName }}</view>
            <view class="post-time">{{ formatTime(item.createdAt) }}</view>
          </view>
        </view>

        <view class="moment-content" v-if="item.content">{{ item.content }}</view>

        <view class="moment-images" v-if="item.files && item.files.length > 0">
          <view
            v-for="(file, imgIndex) in item.files.slice(0, 9)"
            :key="imgIndex"
            class="image-item"
            @click.stop="previewImage(item.files, imgIndex)"
          >
            <beaver-image class="image-item-img" :file-name="file.fileName" mode="aspectFill" />
            <view class="image-overlay" v-if="item.files.length > 9 && imgIndex === 8">
              <text class="more-count">+{{ item.files.length - 9 }}</text>
            </view>
          </view>
        </view>

        <view class="moment-actions" @click.stop>
          <view class="action-btn comment-chip" @click="openDetail(item)">
            <text class="chip-ico">💬</text>
            <text class="action-text">{{ commentCount(item) > 0 ? commentCount(item) : '评论' }}</text>
          </view>
          <view
            class="action-btn"
            :class="{ active: isUserLiked(item) }"
            @click="toggleLike(item)"
          >
            <image :src="getLikeIconSrc(item)" class="action-icon" />
            <text class="action-text">{{
              item.likes && item.likes.length ? item.likes.length : '赞'
            }}</text>
          </view>
        </view>

        <view class="comment-preview" v-if="item.comments && item.comments.length">
          <view
            v-for="(c, ci) in item.comments.slice(0, 3)"
            :key="ci"
            class="comment-line"
            @click.stop="openDetail(item)"
          >
            <text class="comment-name">{{ c.userName }}：</text>
            <text class="comment-body">{{ c.content }}</text>
          </view>
        </view>

        <view class="moment-engagement" v-if="(item.likes && item.likes.length) > 0">
          <view class="likes-display">
            <image src="@/static/img/moment/like.svg" class="like-icon" />
            <text class="like-text">
              <text v-for="(like, likeIndex) in item.likes" :key="likeIndex" class="like-name">
                {{ like.userName }}
                <text v-if="likeIndex < item.likes.length - 1">、</text>
              </text>
            </text>
          </view>
        </view>
      </view>
    </view>

    <view class="post-button" @click="goToPost">
      <image src="@/static/img/moment/add.svg" class="icon" />
    </view>
  </beaver-layout>
</template>

<script lang="ts">
import { computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { useMomentStore } from '@/pinia/moment/moment';
import { useUserStore } from '@/pinia/user/user';
import { useNotificationStore } from '@/pinia/notification/notification';
import { likeMomentApi } from '@/api/moment';
import { formatTime } from '@/utils/time/time';
import Logger from '@/utils/logger/logger';
import BeaverImage from '@/component/ui/image/image.vue';
import BeaverLayout from '@/component/ui/layout/layout.vue';
import { previewOnlineFileApi } from '@/api/file';
import type { IMomentModel } from '@/types/ajax/moment';

export default {
  components: {
    BeaverImage,
    BeaverLayout,
  },
  setup() {
    const logger = new Logger('朋友圈页面');
    const momentStore = useMomentStore();
    const userStore = useUserStore();
    const notificationStore = useNotificationStore();

    const momentUnread = computed(() => notificationStore.momentUnread);
    const momentBadgeText = computed(() => {
      const n = momentUnread.value;
      return n > 99 ? '99+' : String(n);
    });

    const commentCount = (item: IMomentModel) => item.comments?.length ?? 0;

    const isUserLiked = (item: IMomentModel) => {
      const currentUserId = userStore.userInfo.userId;
      return item.likes && item.likes.some((like) => like.userId === currentUserId);
    };

    const getLikeIconSrc = (item: IMomentModel) => {
      return isUserLiked(item)
        ? '/static/img/moment/like.svg'
        : '/static/img/moment/like-unliked.svg';
    };

    const toggleLike = async (item: IMomentModel) => {
      const currentUserId = userStore.userInfo.userId;
      const hasLiked = isUserLiked(item);

      try {
        const res = await likeMomentApi({ momentId: item.id, status: !hasLiked });
        if (res.code === 0) {
          if (!hasLiked) {
            if (!item.likes) item.likes = [];
            item.likes.push({ userId: currentUserId, userName: userStore.userInfo.nickName });
          } else {
            const index = item.likes.findIndex((like) => like.userId === currentUserId);
            if (index !== -1) {
              item.likes.splice(index, 1);
            }
          }
        }
      } catch (error) {
        logger.error({
          text: '点赞操作失败',
          data: {
            error: error instanceof Error ? error.message : String(error),
            momentId: item.id,
            action: hasLiked ? 'unlike' : 'like',
          },
        });
      }
    };

    const goToPost = () => {
      uni.navigateTo({ url: '/pages/moment/post/post' });
    };

    const goMomentMessages = () => {
      uni.navigateTo({ url: '/pages/moment/messages/messages' });
    };

    const openDetail = (item: { id: number }) => {
      uni.navigateTo({
        url: `/pages/moment/detail/detail?momentId=${item.id}`,
      });
    };

    const previewImage = (files: { fileName: string }[], current: number) => {
      const urls = files.map((file) => previewOnlineFileApi(file.fileName || ''));
      uni.previewImage({
        urls,
        current: urls[current] || urls[0],
      });
    };

    momentStore.initMomentApi();

    onShow(() => {
      notificationStore.refreshFromLocal();
      momentStore.initMomentApi();
    });

    return {
      momentStore,
      userStore,
      momentUnread,
      momentBadgeText,
      commentCount,
      isUserLiked,
      getLikeIconSrc,
      toggleLike,
      goToPost,
      goMomentMessages,
      openDetail,
      previewImage,
      formatTime,
    };
  },
};
</script>

<style lang="less" scoped>
.cover-header {
  position: relative;
  height: 600rpx;
  margin: 0 0 48rpx;

  .cover-bg {
    position: absolute;
    left: 0;
    right: 0;
    top: 24rpx;
    bottom: 60rpx;
    background: #e86835;
    border-radius: 0;
  }

  .bell-wrap {
    position: absolute;
    top: 36rpx;
    right: 24rpx;
    z-index: 2;

    .bell-btn {
      width: 72rpx;
      height: 72rpx;
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.25);
      display: flex;
      align-items: center;
      justify-content: center;

      .bell-ico {
        font-size: 36rpx;
      }
    }

    .bell-badge {
      position: absolute;
      right: -8rpx;
      top: -8rpx;
      min-width: 32rpx;
      padding: 4rpx 10rpx;
      background: #ff4757;
      border-radius: 20rpx;
      text-align: center;

      text {
        color: #fff;
        font-size: 20rpx;
        font-weight: 600;
      }
    }
  }

  .profile-row {
    position: absolute;
    right: 32rpx;
    bottom: 0;
    display: flex;
    align-items: flex-end;
    z-index: 2;

    .profile-name {
      color: #fff;
      font-size: 36rpx;
      font-weight: bold;
      margin-right: 24rpx;
      margin-bottom: 80rpx;
      text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.5);
    }

    .profile-avatar {
      width: 140rpx;
      height: 140rpx;
      border-radius: 16rpx;
      padding: 4rpx;
      background: #fff;
      box-shadow: 0 10rpx 20rpx rgba(0, 0, 0, 0.1);

      .profile-avatar-img {
        width: 100%;
        height: 100%;
        border-radius: 12rpx;
      }
    }
  }
}

.moment-list {
  padding: 0 16rpx 160rpx;
  background: #f9fafb;
}

.moment-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  border: 1rpx solid #ebeef5;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

.moment-header {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.user-avatar {
  width: 64rpx;
  height: 64rpx;
  border-radius: 16rpx;
  overflow: hidden;
  margin-right: 16rpx;
  border: 1rpx solid #ebeef5;

  .user-avatar-img {
    width: 100%;
    height: 100%;
  }
}

.user-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #2d3436;
}

.post-time {
  font-size: 22rpx;
  color: #b2bec3;
}

.moment-content {
  font-size: 28rpx;
  line-height: 1.5;
  color: #2d3436;
  margin-bottom: 20rpx;
}

.moment-images {
  display: flex;
  flex-wrap: wrap;
  margin: 0 -4rpx 20rpx;

  .image-item {
    width: calc(33.333% - 8rpx);
    height: 0;
    padding-bottom: calc(33.333% - 8rpx);
    background: #f8f9fa;
    border-radius: 8rpx;
    position: relative;
    margin: 4rpx;
    overflow: hidden;

    .image-item-img {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
    }
  }
}

.image-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;

  .more-count {
    color: #fff;
    font-size: 28rpx;
    font-weight: 600;
  }
}

.moment-actions {
  display: flex;
  gap: 16rpx;
  margin-top: 8rpx;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 12rpx 16rpx;
  border-radius: 20rpx;
  background: #f8f9fa;

  &.active {
    background: #ffe6d9;

    .action-text {
      color: #ff4757;
    }
  }

  .chip-ico {
    font-size: 24rpx;
  }

  .action-icon {
    width: 28rpx;
    height: 28rpx;
  }

  .action-text {
    font-size: 24rpx;
    color: #636e72;
    font-weight: 500;
  }
}

.comment-preview {
  margin-top: 16rpx;
  padding: 12rpx 16rpx;
  background: #f8f9fa;
  border-radius: 16rpx;

  .comment-line {
    margin-bottom: 8rpx;
    font-size: 24rpx;
    line-height: 1.5;

    .comment-name {
      color: #576b95;
      font-weight: 500;
    }

    .comment-body {
      color: #333;
    }
  }
}

.moment-engagement {
  margin-top: 16rpx;

  .likes-display {
    display: flex;
    align-items: flex-start;
    gap: 8rpx;
    padding: 12rpx 16rpx;
    background: #f8f9fa;
    border-radius: 16rpx;

    .like-icon {
      width: 20rpx;
      height: 20rpx;
      margin-top: 4rpx;
    }

    .like-text {
      font-size: 24rpx;
      color: #636e72;
      flex: 1;
    }

    .like-name {
      color: #576b95;
      font-weight: 500;
    }
  }
}

.post-button {
  position: fixed;
  right: 32rpx;
  bottom: 120rpx;
  width: 96rpx;
  height: 96rpx;
  border-radius: 24rpx;
  background: linear-gradient(135deg, #ff7d45 0%, #e86835 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6rpx 20rpx rgba(255, 125, 69, 0.3);
  z-index: 100;

  .icon {
    width: 40rpx;
    height: 40rpx;
    filter: brightness(0) invert(1);
  }
}
</style>