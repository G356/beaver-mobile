<template>
  <view class="multi-bar">
    <view
      class="action"
      :class="{ disabled: !hasSelection }"
      @click="onForwardOne"
    >
      <text>逐条转发</text>
    </view>
    <view
      class="action"
      :class="{ disabled: !hasSelection }"
      @click="onForwardMerge"
    >
      <text>合并转发</text>
    </view>
    <view
      class="action danger"
      :class="{ disabled: !hasSelection }"
      @click="onDelete"
    >
      <text>删除</text>
    </view>
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'
import { usePageChatStore } from '@/pinia/page/pageChat/pageChat'
import { useForwardStore } from '@/pinia/forward/forward'
import { deleteChatMessages } from '../../utils/messageCommands'

export default {
  name: 'ChatMultiSelectBar',
  setup() {
    const pageChatStore = usePageChatStore()
    const forwardStore = useForwardStore()

    const hasSelection = computed(() => pageChatStore.selectedMessageIds.length > 0)

    const goPick = (mode: number) => {
      if (!hasSelection.value) return
      forwardStore.setPayload([...pageChatStore.selectedMessageIds], mode)
      pageChatStore.cancelMultiSelect()
      uni.navigateTo({ url: '/pages/chat/forwardPicker/forwardPicker' })
    }

    const onForwardOne = () => goPick(1)
    const onForwardMerge = () => goPick(2)

    const onDelete = () => {
      if (!hasSelection.value) return
      uni.showModal({
        title: '删除消息',
        content: `确定删除选中的 ${pageChatStore.selectedMessageIds.length} 条消息？`,
        success: async (res) => {
          if (!res.confirm) return
          const ids = [...pageChatStore.selectedMessageIds]
          const err = await deleteChatMessages(pageChatStore.conversationId, ids)
          if (err) {
            uni.showToast({ title: err, icon: 'none' })
            return
          }
          pageChatStore.cancelMultiSelect()
          uni.showToast({ title: '已删除', icon: 'success' })
        },
      })
    }

    return { hasSelection, onForwardOne, onForwardMerge, onDelete }
  },
}
</script>

<style lang="less" scoped>
.multi-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 24rpx 16rpx;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  background: #fff;
  border-top: 2rpx solid #e9edf2;
  z-index: 110;
}

.action {
  flex: 1;
  text-align: center;
  font-size: 28rpx;
  color: #2d3436;

  &.disabled {
    opacity: 0.35;
  }

  &.danger {
    color: #ff5252;
  }
}
</style>