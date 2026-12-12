<template>
  <BeaverLayout title="机器人" :show-back="true" @back="goBack">
    <view v-if="robots.length === 0" class="empty">
      <image src="@/static/img/friend/ai-icon.svg" class="icon" mode="aspectFit" />
      <text class="title">暂无机器人</text>
    </view>
    <view v-else class="list">
      <view
        v-for="robot in robots"
        :key="robot.userId"
        class="row"
        @click="openDetail(robot.userId)"
      >
        <BeaverImage
          v-if="robot.fileName"
          :file-name="robot.fileName"
          mode="aspectFill"
          image-class="avatar"
        />
        <view v-else class="avatar placeholder" />
        <view class="info">
          <text class="name">{{ robot.notice || robot.nickname }}</text>
          <text class="sub">数字伙伴</text>
        </view>
      </view>
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { computed, onMounted } from 'vue'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import { useFriendStore } from '@/pinia/friend/friend'

export default {
  name: 'RobotList',
  components: { BeaverLayout, BeaverImage },
  setup() {
    const friendStore = useFriendStore()
    const robots = computed(() => friendStore.robotFriendList)

    onMounted(() => {
      friendStore.loadFromLocal()
    })

    const openDetail = (userId: string) => {
      uni.navigateTo({ url: `/pages/contact/detail/detail?userI=${userId}` })
    }

    return {
      robots,
      openDetail,
      goBack: () => uni.navigateBack(),
    }
  },
}
</script>

<style lang="less" scoped>
.empty {
  padding: 120rpx;
  text-align: center;

  .icon {
    width: 88rpx;
    height: 88rpx;
  }

  .title {
    display: block;
    margin-top: 24rpx;
    font-size: 32rpx;
  }
}

.list {
  background: #fff;

  .row {
    display: flex;
    align-items: center;
    padding: 28rpx 32rpx;
    border-bottom: 1rpx solid #ebeef5;

    .avatar {
      width: 88rpx;
      height: 88rpx;
      border-radius: 44rpx;
      margin-right: 24rpx;

      &.placeholder {
        background: #eee;
      }
    }

    .name {
      font-size: 30rpx;
      font-weight: 500;
    }

    .sub {
      display: block;
      font-size: 24rpx;
      color: #636e72;
    }
  }
}
</style>