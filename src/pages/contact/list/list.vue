<template>
  <view class="container">
    <!-- 使用通用Header组件 -->
    <PageHeader 
      title="通讯录"
      :show-back="false"
    />
    
    <view class="quick-actions" :style="{ top: bodyTop }">
      <view
        v-for="entry in quickEntries"
        :key="entry.key"
        class="quick-action-item"
        @click="navigateTo(entry.url)"
      >
        <view class="action-icon-wrap">
          <view class="action-icon">
            <image :src="entry.icon" mode="aspectFit" class="action-icon-img" />
          </view>
          <view v-if="entry.badge > 0" class="action-badge">
            <text class="action-badge-text">{{ entry.badge > 99 ? '99+' : entry.badge }}</text>
          </view>
        </view>
        <text class="action-label">{{ entry.title }}</text>
      </view>
    </view>

    <view class="index-bar">
      <view
        v-for="(item, index) in indexList"
        :key="index"
        class="index-item"
        :class="{ active: currentIndex === item }"
        @click="scrollToSection(item)"
      >
        {{ item }}
      </view>
    </view>

    <scroll-view
      scroll-y
      class="content"
      :style="scrollStyle"
      :scroll-into-view="'section-' + currentIndex"
      @scroll="onScroll"
    >
      <view class="search-wrapper">
        <view class="search-bar" @click="navigateTo('/pages/contact/search/search')">
          <view class="search-icon">
            <image src="/static/img/friend/search-icon.svg" mode="aspectFit" class="icon-img" />
          </view>
          <text class="search-placeholder">搜索</text>
        </view>
      </view>

      <!-- 好友列表区域 -->
      <view class="friend-list-container">
        <!-- 根据分组动态渲染好友列表 -->
        <view 
          v-for="(friends, letter) in friendsGroupedByLetter" 
          :key="letter"
          class="friend-section" 
          :id="'section-' + letter"
        >
          <view class="section-header">
            <text class="section-title">{{ letter }}</text>
            <text class="section-count">{{ friends.length }}</text>
          </view>
          <view class="friend-list">
            <view
              v-for="friend in friends"
              :key="friend.userId"
              class="friend-item"
              @click="handleContactTap(friend)"
            >
              <view class="avatar">
                <beaver-image
                  v-if="friend.fileName"
                  :file-name="friend.fileName"
                  mode="aspectFill"
                  class="avatar-img"
                />
                <text v-else>{{ friendDisplayInitial(friend) }}</text>
              </view>
              <view class="friend-content">
                <text class="friend-name">{{ friendDisplayName(friend) }}</text>
              </view>
            </view>
          </view>
        </view>
        
      </view>
    </scroll-view>
  </view>
</template>

<script lang="ts">
import { ref, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { useFriendStore } from '@/pinia/friend/friend';
import BeaverImage from '@/component/ui/image/image.vue';
import PageHeader from '@/component/ui/header/header.vue';
import { refreshTabBarBadges } from '@/app/tabBar/tabBarBadge';
import { syncCustomTabBarSelected } from '@/app/tabBar/tabBarRoute';
import { useNotificationStore } from '@/pinia/notification/notification';

export default {
  components: {
    BeaverImage,
    PageHeader
  },
  setup() {
    const currentIndex = ref('A');
    const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0;
    const navBarPx = uni.upx2px(88);
    const quickBarPx = uni.upx2px(148);
    const bodyTop = `${statusBarHeight + navBarPx}px`;
    const scrollStyle = computed(() => ({
      top: `${statusBarHeight + navBarPx + quickBarPx}px`,
    }));
    
    // 使用Friend Store
    const friendStore = useFriendStore();
    const notificationStore = useNotificationStore();
    const contactInboxUnread = computed(() => notificationStore.contactInboxUnread);
    const quickEntries = computed(() => [
      {
        key: 'notification',
        title: '通知',
        icon: '/static/img/common/message.svg',
        url: '/pages/notification/inbox/inbox',
        badge: contactInboxUnread.value,
      },
      {
        key: 'circle',
        title: '圈子',
        icon: '/static/img/friend/circle.svg',
        url: '/pages/circle/list/list',
        badge: 0,
      },
      {
        key: 'group',
        title: '群聊',
        icon: '/static/img/friend/group-chat.svg',
        url: '/pages/group/list/list',
        badge: 0,
      },
      {
        key: 'robot',
        title: '机器人',
        icon: '/static/img/friend/ai-icon.svg',
        url: '/pages/contact/robots/robots',
        badge: 0,
      },
    ]);
    
    // 使用computed获取好友列表
    const friendList = computed(() => friendStore.humanFriendList);
    
    // 动态计算索引列表
    const indexList = computed(() => {
      const letters = ['↑'];
      // 从好友列表中获取所有的首字母并去重
      const uniqueLetters = [...new Set(
        friendList.value.map(friend => {
          const displayName = friend.notice || friend.nickname || '';
          const firstChar = displayName.charAt(0).toUpperCase();
          // 判断是否为英文字母
          return /[A-Z]/.test(firstChar) ? firstChar : '#';
        })
      )].sort();
      
      return [...letters, ...uniqueLetters];
    });
    
    // 按字母分组好友
    const friendsGroupedByLetter = computed(() => {
      const groups: Record<string, any[]> = {};
      
      // 初始化索引中的所有分组
      indexList.value.forEach(letter => {
        if (letter !== '↑') {
          groups[letter] = [];
        }
      });
      
      friendList.value.forEach(friend => {
        const displayName = friend.notice || friend.nickname || '';
        const firstChar = displayName.charAt(0).toUpperCase();
        const group = /[A-Z]/.test(firstChar) ? firstChar : '#';
        if (!groups[group]) {
          groups[group] = [];
        }
        groups[group].push(friend);
      });

      return groups;
    });
    
    // 滚动事件处理
    const onScroll = (e: any) => {
      // 获取当前可见区域，决定当前高亮索引
      const scrollTop = e.detail.scrollTop;
      // 这里可以实现根据滚动位置更新当前索引
    };
    
    // 滚动到指定索引区域
    const scrollToSection = (index: string) => {
      currentIndex.value = index;
      
      if (index === '↑') {
        uni.pageScrollTo({
          scrollTop: 0,
          duration: 300
        });
      }
    };

    // 页面导航
    const navigateTo = (url: string) => {
      uni.navigateTo({
        url,
        animationType: 'slide-in-right',
        animationDuration: 300
      });
    };

    const friendDisplayName = (friend: { notice?: string; nickname?: string }) => {
      const name = (friend.notice && friend.notice.trim())
        ? friend.notice
        : (friend.nickname || '');
      return name;
    };

    const friendDisplayInitial = (friend: { notice?: string; nickname?: string }) => {
      const name = friendDisplayName(friend);
      return name ? name.charAt(0).toUpperCase() : '?';
    };

    const handleContactTap = (friend: { userId: string }) => {
      uni.navigateTo({
        url: `/pages/contact/detail/detail?id=${friend.userId}`,
        animationType: 'slide-in-right',
        animationDuration: 300
      });
    };
    
    onShow(() => {
      syncCustomTabBarSelected();
      notificationStore.refreshFromLocal();
      friendStore.loadFromLocal();
      void friendStore.refreshFromServer().then(() => refreshTabBarBadges());
    });

    return {
      bodyTop,
      scrollStyle,
      quickEntries,
      contactInboxUnread,
      currentIndex,
      indexList,
      friendList,
      friendsGroupedByLetter,
      scrollToSection,
      navigateTo,
      handleContactTap,
      friendDisplayName,
      friendDisplayInitial,
      onScroll,
    };
  }
}
</script>

<style lang="scss" scoped>
/* 基础样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
  font-family: "PingFang SC", "SF Pro", "微软雅黑", sans-serif;
}

.container {
  background-color: #FFFFFF;
  color: #2D3436;
  font-size: 14px;
  line-height: 1.5;
  overflow-x: hidden;
  position: relative;
  min-height: 100vh;
}



.content {
  position: fixed;
  left: 0;
  right: 0;
  bottom: var(--window-bottom);
  z-index: 1;
}

/* 搜索栏 */
.search-wrapper {
  padding: 0 16px 10px;
}

.search-bar {
  background: #F9FAFB;
  border-radius: 10px;
  height: 38px;
  display: flex;
  align-items: center;
  padding: 0 12px;
}

.search-icon {
  color: #B2BEC3;
  margin-right: 10px;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-placeholder {
  color: #B2BEC3;
  font-size: 14px;
}

/* 索引栏 */
.index-bar {
  position: fixed;
  top: 50%;
  right: 5px;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  z-index: 90;
}

.index-item {
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  color: #636E72;
  font-weight: 500;
}

.index-item.active {
  color: #FF7D45;
  font-weight: 600;
}

/* 好友分组 */
.friend-section {
  margin-bottom: 8px;
  padding: 0 16px;
}

.section-header {
  padding: 16rpx 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1rpx solid rgba(0, 0, 0, 0.06);
  background: #ffffff;
}

.section-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #636e72;
}

.section-count {
  font-size: 24rpx;
  color: #b2bec3;
}

/* 好友列表 */
.friend-list-container {
  position: relative;
}

.friend-list {
  position: relative;
}

.friend-item {
  padding: 10px 0;
  display: flex;
  align-items: center;
  position: relative;
  cursor: pointer;
}

.friend-item:active {
  background-color: #F9FAFB;
}

.friend-item:not(:last-child)::after {
  content: '';
  position: absolute;
  left: 64px;
  right: 0;
  bottom: 0;
  height: 0.5px;
  background-color: #EBEEF5;
}

.avatar {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 16px;
  position: relative;
  margin-right: 16px;
}

.fileName::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 50%;
  background: linear-gradient(180deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 100%);
  border-radius: 14px 14px 0 0;
}

.avatar.primary {
  background: linear-gradient(135deg, #FF7D45 0%, #E86835 100%);
  box-shadow: 0 2px 6px rgba(255, 125, 69, 0.15);
}

.avatar.blue {
  background: linear-gradient(135deg, #4A6FA1 0%, #375782 100%);
  box-shadow: 0 2px 6px rgba(74, 111, 161, 0.15);
}

.avatar.green {
  background: linear-gradient(135deg, #4CAF50 0%, #388E3C 100%);
  box-shadow: 0 2px 6px rgba(76, 175, 80, 0.15);
}

.avatar.purple {
  background: linear-gradient(135deg, #9C27B0 0%, #7B1FA2 100%);
  box-shadow: 0 2px 6px rgba(156, 39, 176, 0.15);
}

.avatar.yellow {
  background: linear-gradient(135deg, #FFD166 0%, #FFC107 100%);
  box-shadow: 0 2px 6px rgba(255, 209, 102, 0.15);
}

.friend-content {
  flex: 1;
  min-width: 0;
}

.friend-name {
  font-size: 16px;
  font-weight: 500;
  color: #2D3436;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 快捷操作区（对标 Flutter _buildQuickEntries） */
.quick-actions {
  position: fixed;
  left: 0;
  right: 0;
  z-index: 2;
  display: flex;
  flex-direction: row;
  padding: 20rpx 16rpx;
  background: #ffffff;
}

.quick-action-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
}

.action-icon-wrap {
  position: relative;
}

.action-icon {
  width: 84rpx;
  height: 84rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff0e8;
}

.action-icon-img {
  width: 44rpx;
  height: 44rpx;
  filter: invert(58%) sepia(56%) saturate(2876%) hue-rotate(339deg) brightness(101%) contrast(101%);
}

.action-badge {
  position: absolute;
  right: -12rpx;
  top: -10rpx;
  min-width: 32rpx;
  padding: 2rpx 10rpx;
  background: #ff5252;
  border: 3rpx solid #ffffff;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-badge-text {
  color: #fff;
  font-size: 20rpx;
  font-weight: 500;
  line-height: 1.2;
}

.action-label {
  margin-top: 12rpx;
  font-size: 24rpx;
  font-weight: 500;
  color: #2d3436;
}



/* 底部占位 */
.tabbar-placeholder {
  height: 56px;
  width: 100%;
}

/* 图标样式 */
.icon-img {
  width: 100%;
  height: 100%;
}

/* 头像图片样式 */
.avatar-img {
  width: 100%;
  height: 100%;
  border-radius: 14px;
  object-fit: cover;
}
</style>
