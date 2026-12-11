<template>
  <view class="message-item-wrapper" @click="onRowTap">
    <view
      v-if="multiSelectMode"
      class="check"
      :class="{ on: selected }"
      @click.stop="toggleSelect"
    />
    <view :class="['info', position]">
      <BeaverImage :file-name="sender.fileName" class="img" @click.stop="handleGoDetail" />
      <view class="contents">
        <messageBody
          :message="message"
          :message-id="messageId"
          :is-self="isMine"
          @longpress="showMenu"
          @scroll-bottom="$emit('scroll-bottom')"
        />
        <view
          v-if="sendFailed && isMine"
          class="fail-tip"
          @click.stop="retrySend"
        >
          发送失败，点击重试
        </view>
        <text v-if="isEdited" class="edited-tip">已编辑</text>
      </view>
    </view>
    <messageActionMenu
      :visible="showActionMenu"
      :message="message"
      :message-id="messageId"
      :sender-name="sender.nickname || sender.nickName || ''"
      :is-mine="isMine"
      :position="menuPosition"
      :message-rect="messageRect"
      :created-at="createdAt"
      @close="closeActionMenu"
    />
  </view>
</template>

<script lang="ts">
import { ref, computed, toRefs } from 'vue'
import BeaverImage from '@/component/image/image.vue'
import messageBody from './message/messageBody.vue'
import messageActionMenu from './popup/messageActionMenu.vue'
import { messageManager } from '@/message-manager'

export default {
  name: 'ChatMessageItem',
  components: { BeaverImage, messageBody, messageActionMenu },
  props: {
    position: { type: String, default: 'left' },
    message: { type: Object, default: () => ({}) },
    messageId: { type: String, default: '' },
    sender: { type: Object, default: () => ({}) },
    currentUserId: { type: String, default: '' },
    conversationId: { type: String, default: '' },
    createdAt: { type: String, default: '' },
    multiSelectMode: { type: Boolean, default: false },
    selected: { type: Boolean, default: false },
    sendFailed: { type: Boolean, default: false },
    isEdited: { type: Boolean, default: false },
  },
  emits: ['scroll-bottom', 'toggle-select'],
  setup(props, { emit }) {
    const { message } = toRefs(props)
    const showActionMenu = ref(false)
    const menuPosition = ref({ x: 0, y: 0 })
    const messageRect = ref({ top: 0, bottom: 0, left: 0, right: 0 })

    const isMine = computed(() => props.sender.userId === props.currentUserId)

    const onRowTap = () => {
      if (props.multiSelectMode && props.messageId) {
        emit('toggle-select', props.messageId)
      }
    }

    const toggleSelect = () => {
      if (props.messageId) emit('toggle-select', props.messageId)
    }

    const showMenu = (event: { currentTarget: { getBoundingClientRect: () => DOMRect } }) => {
      if (props.multiSelectMode) return
      const rect = event.currentTarget.getBoundingClientRect()
      messageRect.value = {
        top: rect.top,
        bottom: rect.bottom,
        left: rect.left,
        right: rect.right,
      }
      showActionMenu.value = true
    }

    const closeActionMenu = () => {
      showActionMenu.value = false
    }

    const handleGoDetail = () => {
      if (props.sender.userId === props.currentUserId) return
      uni.navigateTo({ url: `/pages/contact/detail/detail?id=${props.sender.userId}` })
    }

    const retrySend = async () => {
      if (!props.messageId) return
      try {
        await messageManager.getInstance().resendMessage(props.messageId)
        uni.showToast({ title: '正在重发', icon: 'none' })
      } catch {
        uni.showToast({ title: '重发失败', icon: 'none' })
      }
    }

    return {
      message,
      isMine,
      showActionMenu,
      menuPosition,
      messageRect,
      showMenu,
      closeActionMenu,
      handleGoDetail,
      onRowTap,
      toggleSelect,
      retrySend,
    }
  },
}
</script>

<style lang="less" scoped>
.message-item-wrapper {
  position: relative;
  display: flex;
  align-items: flex-start;
}

.check {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  border: 4rpx solid #b2bec3;
  margin: 24rpx 12rpx 0 0;
  flex-shrink: 0;

  &.on {
    border-color: #ff7d45;
    background: #ff7d45;
  }
}

.info {
  flex: 1;
  display: flex;
  margin-bottom: 20rpx;

  .img {
    width: 90rpx;
    height: 90rpx;
    border-radius: 50%;
    margin: 0 16rpx;
    flex-shrink: 0;
  }

  .contents {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;

    :deep(.bubble) {
      position: relative;
      box-sizing: border-box;
      min-height: 72rpx;
      border-radius: 36rpx;
      background-color: #f5f5f5;
      display: flex;
      align-items: center;
      padding: 20rpx 32rpx;
      max-width: 85%;

      &::before {
        content: '';
        position: absolute;
        left: -16rpx;
        top: 24rpx;
        border: 16rpx solid transparent;
        border-right: 16rpx solid #f5f5f5;
        border-left: 0;
      }
    }

    :deep(.text-bubble .text) {
      color: #333;
    }
  }

  .fail-tip {
    margin-top: 8rpx;
    font-size: 22rpx;
    color: #ff5252;
  }

  .edited-tip {
    margin-top: 6rpx;
    font-size: 22rpx;
    color: #b2bec3;
  }

  &.right {
    flex-direction: row-reverse;

    .contents {
      align-items: flex-end;

      .edited-tip {
        align-self: flex-end;
      }

      :deep(.bubble) {
        background-color: #ff7d45;

        &::before {
          left: auto;
          right: -16rpx;
          border-right: 0;
          border-left: 16rpx solid #ff7d45;
        }
      }

      :deep(.text-bubble .text) {
        color: #fff;
      }

      :deep(.reply-bubble .reply-quote) {
        background: rgba(0, 0, 0, 0.08);
      }
    }
  }
}

:deep(.bubble),
:deep(.content-img),
:deep(.content-emoji) {
  -webkit-touch-callout: none !important;
  user-select: none !important;
}
</style>