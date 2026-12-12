<template>
  <view v-if="visible" class="mask" @click="close">
    <view class="panel" @click.stop>
      <view class="head">
        <text class="user">{{ userLabel }}</text>
        <text class="close" @click="close">×</text>
      </view>
      <view class="tabs">
        <view class="tab" :class="{ active: tab === 'cloud' }" @click="switchCloud">云端工作</view>
        <view class="tab" :class="{ active: tab === 'computer' }" @click="onComputerTab">连接电脑</view>
      </view>
      <scroll-view v-if="tab === 'cloud'" scroll-y class="list">
        <view class="new-task" @click="onNewTask">+ 新任务</view>
        <view
          v-for="item in cloudTasks"
          :key="item.conversationId"
          class="row"
          @click="pick(item)"
        >
          <text class="title">{{ item.title || '会话' }}</text>
          <text class="preview">{{ item.preview }}</text>
        </view>
        <view v-if="!cloudTasks.length" class="empty">还没有云端任务</view>
      </scroll-view>
      <scroll-view v-else scroll-y class="list">
        <view v-if="loadingRemote" class="empty">加载中…</view>
        <template v-else>
          <view class="device-chip" @click="onComputerTab">
            <text>{{ computerLabel }}</text>
            <text class="sub">{{ computer?.isOnline ? '在线' : '点击刷新设备列表' }}</text>
          </view>
          <view
            v-for="d in aiStore.desktops"
            :key="d.deviceId"
            class="row device-row"
            :class="{ selected: computerId === d.deviceId }"
            @click="pickComputer(d)"
          >
            <text class="title">{{ d.deviceName || d.deviceModel || '电脑' }}</text>
            <text class="preview">{{ d.isOnline ? '在线' : '离线' }} · {{ d.deviceOs }}</text>
          </view>
          <view class="new-task" @click="onNewTask">+ 新建任务</view>
          <text class="section">任务</text>
          <view
            v-for="item in computerTasks"
            :key="item.conversationId"
            class="row"
            @click="pick(item)"
          >
            <text class="title">{{ item.title || '会话' }}</text>
            <text class="preview">{{ item.preview }}</text>
          </view>
          <view v-if="computer && !computerTasks.length" class="empty">还没有这台电脑上的任务</view>
          <text class="section">空间</text>
          <view v-if="!computer" class="empty">请先选择一台在线电脑</view>
          <view
            v-for="sp in deviceSpaces"
            :key="sp.id"
            class="row space-row"
            :class="{ selected: draftWorkspaceId === sp.id }"
            @click="pickSpace(sp.id)"
          >
            <text class="title">{{ sp.name }}</text>
            <text class="preview">{{ sp.path || sp.id }}</text>
          </view>
          <view v-if="computer && !deviceSpaces.length" class="empty">暂无工作空间</view>
          <view v-if="computerId" class="clear-pc" @click="clearComputer">断开电脑，使用云上模式</view>
        </template>
      </scroll-view>
    </view>
  </view>
</template>

<script lang="ts">
import { ref, computed, watch } from 'vue'
import type { IAgentConversationItem } from '@/types/api/agent'
import { useUserStore } from '@/pinia/user/user'
import { useAiStore } from '@/pinia/ai/ai'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'AiDrawer',
  props: {
    visible: { type: Boolean, default: false },
    conversations: {
      type: Array as () => IAgentConversationItem[],
      default: () => [],
    },
  },
  emits: ['close', 'open-thread', 'new-task'],
  setup(props, { emit }) {
    const tab = ref<'cloud' | 'computer'>('cloud')
    const loadingRemote = ref(false)
    const userStore = useUserStore()
    const aiStore = useAiStore()
    const userLabel = computed(() => userStore.userInfo?.nickname || '我')
    const computer = computed(() => aiStore.computer)
    const computerId = computed(() => aiStore.computer?.deviceId ?? '')
    const draftWorkspaceId = computed(() => aiStore.draftWorkspaceId)

    const computerLabel = computed(() => {
      if (!computer.value) return '选择电脑'
      return computer.value.deviceName || computer.value.deviceModel || '电脑'
    })

    const cloudTasks = computed(() =>
      props.conversations.filter(c => !c.workspaceId),
    )

    const deviceSpaces = computed(() => {
      const id = computerId.value
      if (!id) return []
      return aiStore.spaces.filter(s => s.deviceId === id)
    })

    const computerTasks = computed(() => {
      const ids = new Set(deviceSpaces.value.map(s => s.id))
      return props.conversations.filter(c => c.workspaceId && ids.has(c.workspaceId))
    })

    watch(
      () => aiStore.cloudMode,
      cloud => {
        tab.value = cloud ? 'cloud' : 'computer'
      },
      { immediate: true },
    )

    const close = () => emit('close')
    const pick = (item: IAgentConversationItem) => {
      emit('open-thread', item)
      close()
    }
    const switchCloud = () => {
      tab.value = 'cloud'
      aiStore.selectComputer(null)
    }
    const onNewTask = () => {
      if (tab.value === 'computer') {
        if (!aiStore.computer) {
          showToast('请先选择一台在线电脑', 2000, 'none')
          return
        }
        if (!aiStore.newComputerTask()) return
      } else {
        aiStore.newCloudTask()
      }
      emit('new-task')
      close()
    }
    const onComputerTab = async () => {
      tab.value = 'computer'
      loadingRemote.value = true
      const ok = await aiStore.refreshRemote()
      loadingRemote.value = false
      if (!ok) showToast('加载失败，请重试', 2000, 'none')
      else if (!aiStore.desktops.length) {
        /* keep tab */
      }
      const online = aiStore.desktops.filter(d => d.isOnline)
      if (online.length === 1 && !aiStore.computer) {
        aiStore.selectComputer(online[0])
      }
    }
    const pickSpace = (workspaceId: string) => {
      if (!computer.value) {
        showToast('请先选择电脑', 2000, 'none')
        return
      }
      aiStore.focusSpace(workspaceId)
      close()
    }
    const clearComputer = () => {
      aiStore.selectComputer(null)
      tab.value = 'cloud'
      showToast('已切换云上模式', 1500, 'none')
    }

    const pickComputer = (d: import('@/api/auth').IDeviceInfo) => {
      if (!d.isOnline) {
        showToast('该设备离线', 2000, 'none')
        return
      }
      aiStore.selectComputer(d)
      showToast('已连接电脑', 1500, 'none')
    }

    return {
      aiStore,
      tab,
      loadingRemote,
      userLabel,
      computer,
      computerId,
      computerLabel,
      draftWorkspaceId,
      cloudTasks,
      deviceSpaces,
      computerTasks,
      close,
      pick,
      switchCloud,
      onNewTask,
      onComputerTab,
      pickSpace,
      clearComputer,
      pickComputer,
    }
  },
}
</script>

<style lang="less" scoped>
.mask {
  position: fixed;
  inset: 0;
  z-index: 500;
  background: rgba(0, 0, 0, 0.35);
}

.panel {
  width: 78%;
  max-width: 560rpx;
  height: 100%;
  background: #fff;
  padding: calc(env(safe-area-inset-top) + 24rpx) 28rpx 32rpx;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

.head {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;

  .user {
    font-size: 32rpx;
    font-weight: 600;
    color: #2d3436;
  }

  .close {
    margin-left: auto;
    font-size: 44rpx;
    color: #636e72;
    padding: 8rpx 16rpx;
  }
}

.tabs {
  display: flex;
  gap: 16rpx;
  margin-bottom: 24rpx;

  .tab {
    flex: 1;
    text-align: center;
    padding: 16rpx 0;
    border-radius: 32rpx;
    background: #f5f6f7;
    font-size: 26rpx;
    color: #636e72;

    &.active {
      background: #fff4ed;
      color: #ff7d45;
      font-weight: 600;
    }
  }
}

.list {
  flex: 1;
  min-height: 0;
}

.device-chip {
  padding: 20rpx 24rpx;
  margin-bottom: 16rpx;
  background: #f9fafb;
  border-radius: 16rpx;
  border: 1rpx solid #ebeef5;

  .sub {
    display: block;
    margin-top: 8rpx;
    font-size: 24rpx;
    color: #636e72;
  }
}

.section {
  display: block;
  margin: 24rpx 0 12rpx;
  font-size: 26rpx;
  color: #636e72;
  font-weight: 600;
}

.new-task {
  padding: 20rpx 0;
  font-size: 28rpx;
  color: #ff7d45;
  font-weight: 600;
}

.row {
  padding: 24rpx 0;
  border-bottom: 1rpx solid #f0f0f0;

  &.device-row.selected,
  &.space-row.selected {
    background: #fff8f4;
    margin: 0 -12rpx;
    padding-left: 12rpx;
    padding-right: 12rpx;
    border-radius: 12rpx;
  }

  .title {
    display: block;
    font-size: 30rpx;
    color: #2d3436;
  }

  .preview {
    display: block;
    margin-top: 8rpx;
    font-size: 24rpx;
    color: #b2bec3;
  }
}

.clear-pc {
  margin-top: 32rpx;
  font-size: 26rpx;
  color: #ff7d45;
}

.empty {
  padding: 24rpx 0;
  font-size: 26rpx;
  color: #636e72;
  line-height: 1.5;
}
</style>