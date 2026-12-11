<template>
  <view class="setting-page">
    <BeaverLayout
      title="通用设置"
      :show-background="true"
      background-type="gradient"
      :background-height="120"
      @back="goBack"
    >
      <view class="content">
        <view class="settings-card">
          <view class="setting-item" @click="handleClickItem(1)">
            <text class="setting-title">账号与安全</text>
            <image src="@/static/img/setting/arrow-right.svg" class="arrow-icon" mode="aspectFit" />
          </view>
        </view>

        <view class="settings-card">
          <view class="setting-item" @click="showClearDialog = true">
            <text class="setting-title">清理本地数据</text>
            <image src="@/static/img/setting/arrow-right.svg" class="arrow-icon" mode="aspectFit" />
          </view>
        </view>

        <view class="settings-card">
          <view class="setting-item border" @click="handleClickItem(2)">
            <text class="setting-title">隐私政策</text>
            <image src="@/static/img/setting/arrow-right.svg" class="arrow-icon" mode="aspectFit" />
          </view>
          <view class="setting-item border" @click="handleClickItem(3)">
            <text class="setting-title">用户协议</text>
            <image src="@/static/img/setting/arrow-right.svg" class="arrow-icon" mode="aspectFit" />
          </view>
          <view class="setting-item border" @click="handleClickItem(6)">
            <text class="setting-title">开源致谢</text>
            <image src="@/static/img/setting/arrow-right.svg" class="arrow-icon" mode="aspectFit" />
          </view>
          <view class="setting-item" @click="handleClickItem(4)">
            <text class="setting-title">检查更新</text>
            <image src="@/static/img/setting/arrow-right.svg" class="arrow-icon" mode="aspectFit" />
          </view>
        </view>

        <view class="logout-container">
          <view class="logout-button" @click="showDialog = true">退出登录</view>
        </view>
      </view>
    </BeaverLayout>

    <BeaverDialog
      v-model="showDialog"
      title="退出登录"
      content="退出后需要重新登录，确定要退出吗？"
      type="warning"
      size="medium"
      confirm-text="退出"
      cancel-text="取消"
      @confirm="handleLogout"
      @cancel="showDialog = false"
    />

    <BeaverDialog
      v-model="showClearDialog"
      title="清理本地数据"
      content="这将清除本地所有聊天、好友、群组及缓存记录，是否继续？"
      type="warning"
      size="medium"
      confirm-text="确定清理"
      cancel-text="取消"
      @confirm="handleClearData"
      @cancel="showClearDialog = false"
    />
  </view>
</template>

<script lang="ts">
import { ref } from 'vue';
import { BeaverLayout, BeaverDialog } from '@/component';
import { showToast } from '@/component/toast';
import { useInitStore } from '@/pinia/init/init';

export default {
  name: 'Setting',
  components: {
    BeaverLayout,
    BeaverDialog,
  },
  setup() {
    const showDialog = ref(false);
    const showClearDialog = ref(false);
    const initStore = useInitStore();

    const goBack = () => uni.navigateBack();

    const handleClickItem = (id: number) => {
      const routes: Record<number, string> = {
        1: '/pages/setting/accountSecurity/accountSecurity',
        2: '/pages/setting/privacy/privacy',
        3: '/pages/setting/agreement/agreement',
        4: '/pages/setting/update/update',
        6: '/pages/setting/openSource/openSource',
      };
      const url = routes[id];
      if (url) uni.navigateTo({ url });
    };

    const handleLogout = async () => {
      showDialog.value = false;
      await initStore.logoutCleanup();
      showToast('已退出登录', 2000, 'success');
      uni.reLaunch({ url: '/pages/auth/login/login' });
    };

    const handleClearData = async () => {
      showClearDialog.value = false;
      try {
        await initStore.clearLocalData();
        showToast('本地数据已清空', 2000, 'success');
      } catch {
        showToast('清理失败', 2000, 'none');
      }
    };

    return {
      showDialog,
      showClearDialog,
      goBack,
      handleClickItem,
      handleLogout,
      handleClearData,
    };
  },
};
</script>

<style lang="scss" scoped>
.setting-page {
  min-height: 100vh;
}

.content {
  padding: 16px;
}

.settings-card {
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  margin-bottom: 24px;
  overflow: hidden;
}

.setting-item {
  height: 56px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  &.border {
    border-bottom: 1px solid #ebeef5;
  }

  .setting-title {
    font-size: 14px;
    color: #2d3436;
  }

  .arrow-icon {
    width: 16px;
    height: 16px;
  }
}

.logout-container {
  margin-top: 40px;
}

.logout-button {
  height: 48px;
  line-height: 48px;
  text-align: center;
  background: #fff;
  border-radius: 12px;
  color: #ff5252;
  font-size: 16px;
  font-weight: 500;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}
</style>