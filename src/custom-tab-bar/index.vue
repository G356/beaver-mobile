<template>
  <view class="tab-bar" :style="{ paddingBottom: safeBottom + 'px' }">
    <view
      v-for="(item, index) in tabs"
      :key="item.pagePath"
      class="tab-item"
      @click="onSwitch(index, item.pagePath)"
    >
      <view class="icon-wrap">
        <image
          class="tab-icon"
          :src="selected === index ? item.selectedIconPath : item.iconPath"
          mode="aspectFit"
        />
        <view v-if="badges[index] > 0" class="badge">
          <text>{{ badgeText(badges[index]) }}</text>
        </view>
      </view>
      <text class="tab-text" :class="{ active: selected === index }">{{ item.text }}</text>
    </view>
  </view>
</template>

<script lang="ts">
import { useTabBarStore } from '@/pinia/tabBar/tabBar'

const tabs = [
  {
    pagePath: '/pages/chat/list/list',
    text: '消息',
    iconPath: '/static/tarBar/new-chat.png',
    selectedIconPath: '/static/tarBar/new-chat-active.png',
  },
  {
    pagePath: '/pages/contact/list/list',
    text: '通讯录',
    iconPath: '/static/tarBar/new-friend.png',
    selectedIconPath: '/static/tarBar/new-friend-active.png',
  },
  {
    pagePath: '/pages/ai/home/ai',
    text: 'AI',
    iconPath: '/static/tarBar/ai.png',
    selectedIconPath: '/static/tarBar/ai-active.png',
  },
  {
    pagePath: '/pages/workbench/home/workbench',
    text: '工作台',
    iconPath: '/static/tarBar/workbench.png',
    selectedIconPath: '/static/tarBar/workbench-active.png',
  },
  {
    pagePath: '/pages/user/mine/mine',
    text: '我的',
    iconPath: '/static/tarBar/new-mine.png',
    selectedIconPath: '/static/tarBar/new-mine-active.png',
  },
]

export default {
  name: 'CustomTabBar',
  data() {
    return {
      tabs,
      safeBottom: 0,
    }
  },
  computed: {
    selected(): number {
      return useTabBarStore().selected
    },
    badges(): number[] {
      return useTabBarStore().badges
    },
  },
  mounted() {
    try {
      const info = uni.getSystemInfoSync()
      this.safeBottom = info.safeAreaInsets?.bottom || 0
    } catch {
      this.safeBottom = 0
    }
  },
  methods: {
    badgeText(n: number) {
      return n > 99 ? '99+' : String(n)
    },
    onSwitch(index: number, path: string) {
      useTabBarStore().setSelected(index)
      uni.switchTab({ url: path })
    },
    setSelected(index: number) {
      useTabBarStore().setSelected(index)
    },
  },
}
</script>

<style lang="less" scoped>
.tab-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 56px;
  background: #fff;
  border-top: 1rpx solid rgba(0, 0, 0, 0.12);
  display: flex;
  z-index: 9999;
  box-sizing: content-box;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 4px;

  .icon-wrap {
    position: relative;
    width: 28px;
    height: 28px;

    .tab-icon {
      width: 28px;
      height: 28px;
    }

    .badge {
      position: absolute;
      right: -10px;
      top: -6px;
      min-width: 16px;
      padding: 0 4px;
      background: #ff4757;
      border-radius: 10px;
      text-align: center;

      text {
        color: #fff;
        font-size: 10px;
        font-weight: 600;
        line-height: 16px;
      }
    }
  }

  .tab-text {
    margin-top: 2px;
    font-size: 10px;
    color: #b2bec3;

    &.active {
      color: #ff7d45;
      font-weight: 500;
    }
  }
}
</style>