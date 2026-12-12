<template>
  <view class="ai-page">
    <BeaverHeader
      v-if="aiStore.activeTopicId"
      :title="headerTitle"
      :show-back="true"
      @back="backHome"
    >
      <template #right>
        <text class="drawer-menu" @click="drawerOpen = true">☰</text>
      </template>
    </BeaverHeader>

    <aiDrawer
      :visible="drawerOpen"
      :conversations="aiStore.conversations"
      @close="drawerOpen = false"
      @open-thread="openHistory"
      @new-task="backHome"
    />

    <view v-if="!aiStore.activeTopicId" class="home-body home-body-full">
      <view class="home-top">
        <view class="menu-btn" @click="drawerOpen = true">☰</view>
        <text class="brand">海狸</text>
        <view class="env-chip">
          <text>{{ aiStore.modeChipLabel }}</text>
        </view>
      </view>
      <scroll-view scroll-y class="home-scroll">
        <view class="welcome">
          <text class="welcome-title">海狸，我帮你</text>
          <text class="welcome-sub">{{ welcomeSub }}</text>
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
        <view class="composer-top">
          <aiModelPicker />
        </view>
        <view class="composer-row">
          <input v-model="inputText" class="composer-input" placeholder="问点什么..." @confirm="send()" />
          <view class="send-btn" @click="send()">发送</view>
        </view>
      </view>
    </view>

    <view v-else class="chat-body" :style="{ top: headerTop + 'px' }">
      <scroll-view v-if="aiStore.artifacts.length" scroll-x class="artifact-bar" :show-scrollbar="false">
        <view
          v-for="art in aiStore.artifacts"
          :key="art.id"
          class="artifact-chip"
          @click="openArtifact(art.id)"
        >
          <text>{{ art.name }}</text>
        </view>
      </scroll-view>
      <scroll-view scroll-y class="msg-list">
        <view v-for="msg in aiStore.messages" :key="msg.messageId" class="msg-wrap" :class="msg.role">
          <view class="msg" :class="msg.role">
            <text v-if="msg.role === 'user'">{{ msg.text }}</text>
            <aiMarkdownMessage
              v-else
              :text="msg.text"
              :streaming="!!msg.streaming"
            />
          </view>
          <aiToolBlock v-if="msg.tools?.length" :tools="msg.tools" />
          <aiFileCards
            v-if="msg.tools?.length"
            :tools="msg.tools"
            @open-path="openArtifactPath"
          />
        </view>
        <view v-if="aiStore.loading" class="loading">加载中...</view>
      </scroll-view>
      <view class="composer">
        <view class="composer-top">
          <aiModelPicker />
        </view>
        <view class="composer-row">
          <input v-model="inputText" class="composer-input" placeholder="继续对话..." @confirm="send()" />
          <view class="send-btn" @click="send()">发送</view>
        </view>
      </view>
    </view>

    <aiArtifactSheet
      :visible="artifactSheetOpen"
      :artifact="sheetArtifact"
      @close="artifactSheetOpen = false"
    />
  </view>
</template>

<script lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { BeaverHeader } from '@/component'
import { useAiStore } from '@/pinia/ai/ai'
import { showToast } from '@/component/ui/toast/index'
import aiDrawer from './components/aiDrawer.vue'
import aiToolBlock from './components/aiToolBlock.vue'
import aiArtifactSheet from './components/aiArtifactSheet.vue'
import aiModelPicker from './components/aiModelPicker.vue'
import aiFileCards from './components/aiFileCards.vue'
import aiMarkdownMessage from './components/aiMarkdownMessage.vue'
import { syncCustomTabBarSelected } from '@/app/tabBar/tabBarRoute'
import { refreshTabBarBadges } from '@/app/tabBar/tabBarBadge'
import type { IAgentConversationItem } from '@/types/api/agent'

export default {
  name: 'AiTab',
  components: {
    BeaverHeader,
    aiDrawer,
    aiToolBlock,
    aiArtifactSheet,
    aiModelPicker,
    aiFileCards,
    aiMarkdownMessage,
  },
  setup() {
    const aiStore = useAiStore()
    const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0
    const headerTop = computed(() => statusBarHeight + 44)
    const inputText = ref('')
    const drawerOpen = ref(false)
    const artifactSheetOpen = ref(false)
    const sheetArtifact = computed(() => aiStore.activeArtifact)
    const welcomeSub = computed(() => {
      if (aiStore.draftWorkspaceId) {
        const sp = aiStore.spaces.find(s => s.id === aiStore.draftWorkspaceId)
        return sp ? `将在空间「${sp.name}」下新建任务` : '已选择工作空间'
      }
      if (aiStore.computer) {
        const name = aiStore.computer.deviceName || '电脑'
        return `已连接 ${name}，任务将下发到该设备`
      }
      return '当前是普通会话，不控制电脑'
    })
    const tags = ['写周报', '深度研究', '整理文档', '总结今天']
    const headerTitle = computed(() =>
      aiStore.activeTopicId ? aiStore.activeTitle : 'AI',
    )

    const backHome = () => {
      aiStore.backToHome()
    }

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

    const openArtifact = (id: string) => {
      aiStore.setActiveArtifact(id)
      artifactSheetOpen.value = true
    }

    const openArtifactPath = (path: string) => {
      const ok = aiStore.openArtifactByPath(path)
      if (ok) {
        artifactSheetOpen.value = true
        return
      }
      showToast('暂无该文件预览', 2000, 'none')
    }

    onMounted(() => {
      void aiStore.refreshConversations()
      void aiStore.loadModels()
    })

    onShow(() => {
      syncCustomTabBarSelected()
      refreshTabBarBadges()
      void aiStore.refreshConversations()
      void aiStore.loadModels()
      if (aiStore.computer) void aiStore.loadDesktops()
    })

    return {
      aiStore,
      headerTop,
      inputText,
      drawerOpen,
      artifactSheetOpen,
      sheetArtifact,
      tags,
      headerTitle,
      send,
      openHistory,
      openArtifact,
      openArtifactPath,
      welcomeSub,
      backHome,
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

  .drawer-menu {
    padding-right: 24rpx;
    font-size: 36rpx;
    color: #2d3436;
  }

  .home-top {
    display: flex;
    align-items: center;
    padding: 16rpx 32rpx 0;

    .menu-btn {
      font-size: 36rpx;
      padding-right: 16rpx;
      color: #2d3436;
    }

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

  .artifact-bar {
    white-space: nowrap;
    padding: 12rpx 24rpx 0;
    max-height: 72rpx;

    .artifact-chip {
      display: inline-block;
      margin-right: 16rpx;
      padding: 12rpx 24rpx;
      background: #fff4ed;
      border-radius: 32rpx;
      font-size: 24rpx;
      color: #ff7d45;
    }
  }

  .msg-list {
    flex: 1;
    padding: 24rpx;

    .msg-wrap {
      margin-bottom: 20rpx;
      max-width: 90%;

      &.user {
        margin-left: auto;
      }
    }

    .msg {
      padding: 20rpx 24rpx;
      border-radius: 16rpx;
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
    flex-direction: column;
    align-items: stretch;
    gap: 12rpx;
    padding: 20rpx 24rpx calc(20rpx + env(safe-area-inset-bottom));
    background: #fff;
    border-top: 1rpx solid #eee;

    .composer-row {
      display: flex;
      align-items: center;
      gap: 16rpx;
    }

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