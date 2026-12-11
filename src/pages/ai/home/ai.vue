<template>
  <view class="ai-page">
    <BeaverHeader
      v-if="aiStore.activeTopicId"
      :title="headerTitle"
      :show-back="true"
      @back="aiStore.backToHome()"
    />

    <view v-if="!aiStore.activeTopicId" class="home-body home-body-full">
      <view class="home-top">
        <text class="brand">海狸</text>
        <view class="env-chip">
          <text>云上</text>
        </view>
      </view>
      <scroll-view scroll-y class="home-scroll">
        <view class="welcome">
          <text class="welcome-title">海狸，我帮你</text>
          <text class="welcome-sub">当前是普通会话，不控制电脑</text>
          <scroll-view scroll-x class="tags-scroll" :show-scrollbar="false">
            <view class="tags">
              <view v-for="tag in tags" :key="tag" class="tag" @click="send(tag)">{{ tag }}</view>
            </view>
          </scroll-view>
        </view>
        <view v-if="aiStore.conversations.length" class="recent">
          <text class="recent-label">最近任务</text>
          <view
            v-for="item in aiStore.conversations"
            :key="item.conversationId + item.latestTopicId"
            class="hist-item"
            @click="openHistory(item)"
          >
            <text class="hist-title">{{ item.title || item.preview || '会话' }}</text>
            <text class="hist-preview">{{ item.preview }}</text>
          </view>
        </view>
      </scroll-view>
      <view class="composer">
        <input v-model="inputText" class="composer-input" placeholder="问点什么..." @confirm="send()" />
        <view class="send-btn" @click="send()">发送</view>
      </view>
    </view>

    <view v-else class="chat-body" :style="{ top: headerTop + 'px' }">
      <scroll-view scroll-y class="msg-list">
        <view v-for="msg in aiStore.messages" :key="msg.messageId" class="msg" :class="msg.role">
          <text>{{ msg.text }}{{ msg.streaming ? '▍' : '' }}</text>
        </view>
        <view v-if="aiStore.loading" class="loading">加载中...</view>
      </scroll-view>
      <view class="composer">
        <input v-model="inputText" class="composer-input" placeholder="继续对话..." @confirm="send()" />
        <view class="send-btn" @click="send()">发送</view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { BeaverHeader } from '@/component'
import { useAiStore } from '@/pinia/ai/ai'
import { showToast } from '@/component/toast'
import { syncCustomTabBarSelected } from '@/utils/tabBarRoute'
import { refreshTabBarBadges } from '@/utils/tabBarBadge'
import type { IAgentConversationItem } from '@/types/api/agent'

export default {
  name: 'AiTab',
  components: { BeaverHeader },
  setup() {
    const aiStore = useAiStore()
    const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0
    const headerTop = computed(() => statusBarHeight + 44)
    const inputText = ref('')
    const tags = ['写周报', '深度研究', '整理文档', '总结今天']
    const headerTitle = computed(() =>
      aiStore.activeTopicId ? aiStore.activeTitle : 'AI',
    )

    const send = async (preset?: string) => {
      const text = (preset || inputText.value).trim()
      if (!text) return
      inputText.value = ''
      const ok = aiStore.activeTopicId
        ? await aiStore.reply(text)
        : await aiStore.startTask(text)
      if (!ok) showToast('发送失败', 2000, 'none')
    }

    const openHistory = (item: IAgentConversationItem) => {
      void aiStore.openThread(item.latestTopicId, item.conversationId)
    }

    onMounted(() => {
      void aiStore.refreshConversations()
    })

    onShow(() => {
      syncCustomTabBarSelected()
      refreshTabBarBadges()
      void aiStore.refreshConversations()
    })

    return {
      aiStore,
      headerTop,
      inputText,
      tags,
      headerTitle,
      send,
      openHistory,
    }
  },
}
</script>

<style lang="less" scoped>
.ai-page {
  min-height: 100vh;
  background: #f7f8fa;

  .back-btn {
    font-size: 28rpx;
    color: #ff7d45;
    padding-left: 24rpx;
  }

  .home-body,
  .chat-body {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
  }

  .home-body-full {
    top: 0;
    padding-top: env(safe-area-inset-top);
  }

  .home-top {
    display: flex;
    align-items: center;
    padding: 16rpx 32rpx 0;

    .brand {
      font-size: 36rpx;
      font-weight: 600;
      color: #2d3436;
    }

    .env-chip {
      margin-left: auto;
      padding: 8rpx 20rpx;
      background: #fff;
      border: 1rpx solid #ebeef5;
      border-radius: 32rpx;
      font-size: 24rpx;
      color: #636e72;
    }
  }

  .home-scroll {
    flex: 1;
    padding: 0 40rpx;
  }

  .welcome {
    padding: 56rpx 0 24rpx;

    .welcome-title {
      display: block;
      font-size: 56rpx;
      font-weight: 600;
      color: #2d3436;
    }

    .welcome-sub {
      display: block;
      margin-top: 16rpx;
      font-size: 26rpx;
      color: #636e72;
    }

    .tags-scroll {
      margin-top: 40rpx;
      white-space: nowrap;

      .tags {
        display: inline-flex;
        gap: 16rpx;

        .tag {
          padding: 16rpx 28rpx;
          background: #fff;
          border: 1rpx solid #ebeef5;
          border-radius: 32rpx;
          color: #2d3436;
          font-size: 26rpx;
        }
      }
    }
  }

  .recent {
    padding-bottom: 24rpx;

    .recent-label {
      font-size: 26rpx;
      color: #636e72;
    }

    .hist-item {
      padding: 24rpx 0;
      border-bottom: 1rpx solid #f0f0f0;

      .hist-title {
        display: block;
        font-size: 30rpx;
        color: #2d3436;
      }

      .hist-preview {
        margin-top: 8rpx;
        font-size: 24rpx;
        color: #b2bec3;
      }
    }
  }

  .msg-list {
    flex: 1;
    padding: 24rpx;

    .msg {
      margin-bottom: 20rpx;
      padding: 20rpx 24rpx;
      border-radius: 16rpx;
      max-width: 85%;
      font-size: 28rpx;

      &.user {
        margin-left: auto;
        background: #ff7d45;
        color: #fff;
      }

      &.assistant {
        background: #fff;
        color: #2d3436;
      }
    }

    .loading {
      text-align: center;
      color: #b2bec3;
    }
  }

  .composer {
    display: flex;
    align-items: center;
    gap: 16rpx;
    padding: 20rpx 24rpx calc(20rpx + env(safe-area-inset-bottom));
    background: #fff;
    border-top: 1rpx solid #eee;

    .composer-input {
      flex: 1;
      height: 72rpx;
      background: #f5f6f7;
      border-radius: 36rpx;
      padding: 0 28rpx;
      font-size: 28rpx;
    }

    .send-btn {
      color: #ff7d45;
      font-size: 28rpx;
      font-weight: 500;
    }
  }
}
</style>