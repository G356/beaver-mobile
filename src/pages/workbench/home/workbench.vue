<template>
  <view class="workbench-page">
    <BeaverHeader title="工作台" :show-back="false" />
    <scroll-view
      scroll-y
      class="scroll"
      :style="{ top: headerTop + 'px' }"
      refresher-enabled
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
    >
      <view v-if="loading && groups.length === 0" class="loading">加载中...</view>
      <view v-else-if="groups.length === 0" class="empty">
        <image src="@/static/tarBar/workbench.svg" class="empty-icon" mode="aspectFit" />
        <text class="empty-title">暂无应用</text>
        <text class="empty-desc">管理员在后台配置并上架后，应用会出现在这里</text>
      </view>
      <view v-else>
        <view v-for="group in groups" :key="group.category" class="section">
          <view v-if="group.categoryName" class="section-title">{{ group.categoryName }}</view>
          <view class="grid">
            <view
              v-for="app in group.list"
              :key="app.workbenchAppId"
              class="app-item"
              @click="openApp(app)"
            >
              <BeaverImage
                v-if="app.icon"
                :file-name="app.icon"
                mode="aspectFill"
                image-class="app-icon"
              />
              <view v-else class="app-icon placeholder" />
              <text class="app-name">{{ app.name }}</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script lang="ts">
import { ref, computed, onMounted } from 'vue';
import { BeaverHeader } from '@/component';
import BeaverImage from '@/component/image/image.vue';
import { listWorkbenchAppsApi } from '@/api/workbench';
import { resolveWorkbenchEntry, type IWorkbenchAppGroup, type IWorkbenchAppItem } from '@/types/api/workbench';
import { showToast } from '@/component/toast';
import { onShow } from '@dcloudio/uni-app';
import { refreshTabBarBadges } from '@/utils/tabBarBadge';
import { syncCustomTabBarSelected } from '@/utils/tabBarRoute';

export default {
  name: 'WorkbenchTab',
  components: { BeaverHeader, BeaverImage },
  setup() {
    const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0;
    const headerTop = computed(() => statusBarHeight + 44);
    const loading = ref(false);
    const refreshing = ref(false);
    const groups = ref<IWorkbenchAppGroup[]>([]);

    const load = async () => {
      loading.value = true;
      try {
        const res = await listWorkbenchAppsApi();
        if (res.code === 0) {
          groups.value = res.result?.groups || [];
        } else {
          showToast(res.msg || '加载失败', 2000, 'none');
        }
      } finally {
        loading.value = false;
        refreshing.value = false;
      }
    };

    const onRefresh = () => {
      refreshing.value = true;
      void load();
    };

    const openApp = (app: IWorkbenchAppItem) => {
      const entry = resolveWorkbenchEntry(app);
      if (!entry) {
        showToast('应用入口无效', 2000, 'none');
        return;
      }
      if (app.appType === 0 || app.entryConfig?.type === 0) {
        if (entry === 'moment') {
          uni.navigateTo({ url: '/pages/moment/list/list' });
          return;
        }
        showToast(`未知内部应用：${entry}`, 2000, 'none');
        return;
      }
      if (app.openMode === 1) {
        // #ifdef H5
        window.open(entry);
        // #endif
        // #ifndef H5
        uni.navigateTo({
          url: `/pages/workbench/webview/webview?url=${encodeURIComponent(entry)}&title=${encodeURIComponent(app.name)}`,
        });
        // #endif
        return;
      }
      uni.navigateTo({
        url: `/pages/workbench/webview/webview?url=${encodeURIComponent(entry)}&title=${encodeURIComponent(app.name)}`,
      });
    };

    onMounted(() => {
      void load();
    });

    onShow(() => {
      syncCustomTabBarSelected();
      refreshTabBarBadges();
    });

    return {
      headerTop,
      loading,
      refreshing,
      groups,
      onRefresh,
      openApp,
    };
  },
};
</script>

<style lang="less" scoped>
.workbench-page {
  min-height: 100vh;
  background: #f9fafb;

  .scroll {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 24rpx;
    box-sizing: border-box;
  }

  .loading {
    text-align: center;
    padding: 80rpx;
    color: #636e72;
  }

  .empty {
    margin-top: 120rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 48rpx;

    .empty-icon {
      width: 80rpx;
      height: 80rpx;
      margin-bottom: 24rpx;
    }

    .empty-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #2d3436;
    }

    .empty-desc {
      margin-top: 12rpx;
      font-size: 24rpx;
      color: #636e72;
      text-align: center;
    }
  }

  .section {
    margin-bottom: 32rpx;

    .section-title {
      font-size: 28rpx;
      font-weight: 600;
      color: #2d3436;
      margin-bottom: 16rpx;
    }

    .grid {
      display: flex;
      flex-wrap: wrap;

      .app-item {
        width: 25%;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 16rpx 8rpx;
        box-sizing: border-box;

        .app-icon {
          width: 96rpx;
          height: 96rpx;
          border-radius: 20rpx;
          background: #fff;

          &.placeholder {
            background: #eee;
          }
        }

        .app-name {
          margin-top: 12rpx;
          font-size: 22rpx;
          color: #2d3436;
          text-align: center;
          width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }
}
</style>