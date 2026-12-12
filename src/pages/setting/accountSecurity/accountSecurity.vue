<template>
  <BeaverLayout
    title="账号与安全"
    :show-back="true"
    :show-background="true"
    background-type="gradient"
    :background-height="60"
    @back="goBack"
  >
    <view class="content">
      <view class="card">
        <view class="item border" @click="goProfile">
          <view class="text">
            <text class="title">手机号</text>
            <text class="sub">{{ maskPhone(userInfo.phone) }}</text>
          </view>
          <image src="@/static/img/setting/arrow-right.svg" class="arrow" mode="aspectFit" />
        </view>
        <view class="item" @click="goProfile">
          <view class="text">
            <text class="title">邮箱</text>
            <text class="sub">{{ maskEmail(userInfo.email) }}</text>
          </view>
          <image src="@/static/img/setting/arrow-right.svg" class="arrow" mode="aspectFit" />
        </view>
      </view>

      <view class="card">
        <view class="item border" @click="goChangePassword">
          <view class="text">
            <text class="title">修改密码</text>
            <text class="sub">定期更换密码可提升账号安全性</text>
          </view>
          <image src="@/static/img/setting/arrow-right.svg" class="arrow" mode="aspectFit" />
        </view>
        <view class="item" @click="goDevices">
          <view class="text">
            <text class="title">登录设备管理</text>
            <text class="sub">查看并管理已登录的设备</text>
          </view>
          <image src="@/static/img/setting/arrow-right.svg" class="arrow" mode="aspectFit" />
        </view>
      </view>
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { computed } from 'vue';
import BeaverLayout from '@/component/ui/layout/layout.vue';
import { useUserStore } from '@/pinia/user/user';

export default {
  name: 'AccountSecurity',
  components: { BeaverLayout },
  setup() {
    const userStore = useUserStore();
    const userInfo = computed(() => userStore.userInfo);

    const maskPhone = (phone?: string) => {
      if (!phone) return '未绑定';
      if (phone.length < 7) return phone;
      return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
    };

    const maskEmail = (email?: string) => {
      if (!email) return '未绑定';
      const parts = email.split('@');
      if (parts.length !== 2) return email;
      const name = parts[0];
      const masked = name.length <= 2 ? `${name[0]}*` : `${name.slice(0, 2)}***`;
      return `${masked}@${parts[1]}`;
    };

    const goBack = () => uni.navigateBack();
    const goProfile = () => uni.navigateTo({ url: '/pages/user/profile/profile' });
    const goChangePassword = () => uni.navigateTo({ url: '/pages/setting/accountSecurity/changePassword/changePassword' });
    const goDevices = () => uni.navigateTo({ url: '/pages/setting/accountSecurity/devices/devices' });

    return {
      userInfo,
      maskPhone,
      maskEmail,
      goBack,
      goProfile,
      goChangePassword,
      goDevices,
    };
  },
};
</script>

<style lang="less" scoped>
.content {
  padding: 32rpx;
}

.card {
  background: #fff;
  border-radius: 40rpx;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.08);
  margin-bottom: 48rpx;
  overflow: hidden;
}

.item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 32rpx;

  &.border {
    border-bottom: 1rpx solid #ebeef5;
  }

  .text {
    flex: 1;
    padding-right: 16rpx;

    .title {
      display: block;
      font-size: 28rpx;
      font-weight: 500;
      color: #2d3436;
    }

    .sub {
      display: block;
      margin-top: 8rpx;
      font-size: 24rpx;
      color: #636e72;
    }
  }

  .arrow {
    width: 32rpx;
    height: 32rpx;
  }
}
</style>