<template>
  <view class="info-list">
    <scroll-view
      scroll-y
      class="scroll"
      refresher-background="#f5f5f5"
      :scroll-top="scrollTop"
      :upper-threshold="80"
      :refresher-threshold="40"
      :style="{ height: contentHeight + 'rpx', marginTop: statusBarHeight + 44 + 'px' }"
      @scrolltoupper="onScrollToUpper"
    >
      <view v-if="loadingMore" class="load-tip">加载更早的消息…</view>
      <view v-else-if="!hasMore && messages.length" class="load-tip muted">没有更多了</view>
      <view v-for="item in messages" :key="item.messageId || item.id" class="message-list-row">
        <notificationMessage
          v-if="isNotificationRow(item)"
          :message="item.msg"
          :msg-preview="item.msgPreview || ''"
        />
        <recalledMessage
          v-else-if="isRecalledRow(item)"
          :is-self="item.sender?.userId === userInfo.userId"
        />
        <messageItem
          v-else
          :message="item.msg"
          :message-id="item.messageId"
          :sender="item.sender"
          :created-at="item.create_at"
          :position="item.sender.userId === userInfo.userId ? 'right' : 'left'"
          :current-user-id="userInfo.userId"
          :conversation-id="conversationId"
          :multi-select-mode="multiSelectMode"
          :selected="selectedSet.has(item.messageId)"
          :send-failed="isSendFailed(item)"
          :is-edited="item.serverMsgStatus === 3"
          @scroll-bottom="scrollToBottom"
          @toggle-select="onToggleSelect"
        />
      </view>
    </scroll-view>
  </view>
</template>

<script lang="ts">
import { ref, computed, toRefs, watch } from 'vue'
import { useUserStore } from '@/pinia/user/user'
import { usePageChatStore } from '@/pinia/page/pageChat/pageChat'
import { useMessageStore } from '@/pinia/message/message'
import { storeToRefs } from 'pinia'
import { MessageType } from '@/types/store/message'
import { MessageStatus } from '@/types/store/message'
import type { IMessage } from '@/types/ajax/chat'
import messageItem from './messageItem.vue'
import notificationMessage from './message/notification.vue'
import recalledMessage from './message/recalled.vue'

function rowMsgType(item: IMessage) {
  return Number(item?.msg?.type ?? 0)
}

export default {
  name: 'ChatMessageList',
  components: { messageItem, notificationMessage, recalledMessage },
  props: {
    messages: { type: Array as () => IMessage[], default: () => [] },
    conversationId: { type: String, default: '' },
  },
  setup(props) {
    const { messages, conversationId } = toRefs(props)
    const pageChatStore = usePageChatStore()
    const messageStore = useMessageStore()
    const { multiSelectMode, selectedMessageIds } = storeToRefs(pageChatStore)
    const selectedSet = computed(() => new Set(selectedMessageIds.value))
    const onToggleSelect = (id: string) => pageChatStore.toggleMessageSelection(id)

    const pagination = computed(() =>
      messageStore.pagination.get(conversationId.value) ?? {
        hasMore: true,
        loadingMore: false,
      },
    )
    const loadingMore = computed(() => pagination.value.loadingMore)
    const hasMore = computed(() => pagination.value.hasMore)

    const userStore = useUserStore()
    const statusBarHeight = ref(uni.getSystemInfoSync().statusBarHeight || 0)
    const scrollTop = ref(0)

    const userInfo = computed(() => userStore.userInfo)
    const contentHeight = computed(() => pageChatStore.getContentHeight)

    const isNotificationRow = (item: IMessage) =>
      rowMsgType(item) === MessageType.NOTIFICATION

    const isRecalledRow = (item: IMessage) =>
      rowMsgType(item) === MessageType.WITHDRAW

    const isSendFailed = (item: IMessage) => {
      if (item.sender?.userId !== userInfo.value.userId) return false
      if (item.status === 2) return true
      return messageStore.getSendStatus(item.messageId) === MessageStatus.FAILED
    }

    const scrollToBottom = () => {
      setTimeout(() => {
        scrollTop.value = scrollTop.value === 99999 ? 99998 : 99999
      }, 50)
    }

    const onScrollToUpper = () => {
      if (!conversationId.value || loadingMore.value || !hasMore.value) return
      void messageStore.loadMoreMessages(conversationId.value)
    }

    watch(
      () => messages.value[messages.value.length - 1]?.messageId,
      () => scrollToBottom(),
    )

    return {
      scrollTop,
      statusBarHeight,
      userInfo,
      contentHeight,
      scrollToBottom,
      isNotificationRow,
      isRecalledRow,
      isSendFailed,
      multiSelectMode,
      selectedSet,
      onToggleSelect,
      onScrollToUpper,
      loadingMore,
      hasMore,
    }
  },
}
</script>

<style lang="less" scoped>
.info-list {
  flex: 1;
  overflow: hidden;
}

.scroll {
  box-sizing: border-box;
}

.load-tip {
  text-align: center;
  padding: 16rpx;
  font-size: 24rpx;
  color: #636e72;

  &.muted {
    color: #b2bec3;
  }
}

.message-list-row {
  padding: 0 16rpx;
}
</style>