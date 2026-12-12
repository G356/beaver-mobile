<template>
  <view class="chat-input-container">
    <view class="input-area" :style="inputAreaStyle">
      <view v-if="replyTarget" class="reply-bar">
        <view class="reply-bar-body">
          <text class="reply-label">回复 {{ replyTarget.senderName }}</text>
          <text class="reply-preview">{{ replyPreview }}</text>
        </view>
        <text class="reply-close" @click="clearReply">×</text>
      </view>
      <view class="input-wrapper">
        <view class="text-input-wrapper">
          <input
            class="text-input"
            :value="inputText"
            :adjust-position="false"
            :hold-keyboard="true"
            :confirm-hold="true"
            :fixed="true"
            confirm-type="send"
            placeholder="请输入内容"
            @input="handleTextInput"
            @keyboardheightchange="handleKeyboardChange"
            @focus="handleInputFocus"
            @confirm="handleConfirm"
            ref="textInputRef"
          />
        </view>

        <view class="action-btn" @click="onEmojiToggle">
          <!-- #ifdef H5 -->
          <image
            class="action-icon"
            :class="{ 'action-icon--on': showEmoji }"
            src="/static/img/chat/emo.svg"
            mode="aspectFit"
          />
          <!-- #endif -->
          <!-- #ifndef H5 -->
          <image
            class="action-icon"
            :src="showEmoji ? '/static/img/chat/keyboard.svg' : '/static/img/chat/emo.svg'"
            mode="aspectFit"
          />
          <!-- #endif -->
        </view>

        <view class="action-btn" @click="toggleMorePanel">
          <image class="action-icon" src="/static/img/chat/option.svg" mode="aspectFit" />
        </view>
      </view>
    </view>

    <emojiPopup v-if="showEmoji" @openEmojiStore="openEmojiStore" />

    <view v-if="showMore" class="more-panel">
      <optionPopup />
    </view>
  </view>
</template>

<script lang="ts">
/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-uniapp
 * https://github.com/beaver-im/beaver-uniapp
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the MIT License.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

import { ref, computed } from 'vue';
import type { PropType } from 'vue';
import { usePageChatStore } from '@/pinia/page/pageChat/pageChat';
import { debounce } from '@/utils/function/debounce';
import Logger from '@/utils/logger/logger';
import { showToast } from '@/component/ui/toast/index';
import emojiPopup from './popup/emojiPanel.vue';
import optionPopup from './popup/morePanel.vue';
import { getMsgBodyPreview } from '@/core/business/chat/messagePreview';

export default {
  name: 'inputBar',
  components: {
    emojiPopup,
    optionPopup,
  },
  props: {
    chatType: {
      type: String as PropType<'single' | 'group'>,
      default: 'single',
    },
  },
  setup() {
    const logger = new Logger('聊天输入栏');
    const pageChatStore = usePageChatStore();
    const textInputRef = ref<any>(null);
    const isSending = ref(false);

    const canSend = computed(() => pageChatStore.inputText.trim().length > 0);

    const inputText = computed({
      get: () => pageChatStore.inputText,
      set: (value: string) => pageChatStore.manageInputText('set', value),
    });

    const showEmoji = computed(() => pageChatStore.showEmoji);
    const showMore = computed(() => pageChatStore.showMore);
    const replyTarget = computed(() => pageChatStore.replyTarget);
    const replyPreview = computed(() =>
      getMsgBodyPreview(replyTarget.value?.originMsg as Record<string, unknown>),
    );
    const clearReply = () => pageChatStore.clearReplyTarget();

    const inputAreaStyle = computed(() => {
      const info = uni.getSystemInfoSync();
      const ratio = info.windowWidth / 750;
      const bottomPx = pageChatStore.bottomHeight * ratio;
      return { bottom: `${bottomPx}px` };
    });

    const readInputValue = (e: unknown): string => {
      if (typeof e === 'string') return e;
      const evt = e as { detail?: { value?: unknown }; target?: { value?: unknown } };
      const raw = evt?.detail?.value ?? evt?.target?.value;
      return typeof raw === 'string' ? raw : '';
    };

    const handleTextInput = debounce((e: unknown) => {
      pageChatStore.manageInputText('set', readInputValue(e));
    }, 100);

    const handleInputFocus = () => {
      pageChatStore.toggleInputFocus();
    };

    const handleKeyboardChange = (e: { detail: { height: number } }) => {
      const height = e.detail.height === 0 ? 0 : e.detail.height * 2 - 25;
      pageChatStore.updateKeyboardHeight(height);
    };

    const handleConfirm = () => {
      if (canSend.value) {
        sendTextMessage();
      }
    };

    const onEmojiToggle = () => {
      const willOpen = !pageChatStore.showEmoji;
      if (willOpen) {
        uni.hideKeyboard();
        // #ifdef H5
        textInputRef.value?.blur?.();
        // #endif
      }
      pageChatStore.toggleEmojiPanel();
      // #ifndef H5
      if (!willOpen && pageChatStore.showEmoji === false) {
        textInputRef.value?.focus?.();
      }
      // #endif
    };

    const toggleMorePanel = () => {
      pageChatStore.toggleMorePanel();
    };

    const openEmojiStore = () => {
      pageChatStore.closeAllPanels();
      uni.navigateTo({ url: '/pages/emoji/shop/shop' });
    };

    const sendTextMessage = async () => {
      if (!canSend.value || isSending.value) return;
      isSending.value = true;
      try {
        const success = await pageChatStore.sendTextMessage();
        if (success) {
          pageChatStore.manageInputText('clear');
        }
      } catch (error) {
        logger.error({
          text: '发送文本消息失败',
          data: {
            error: (error as Error)?.message,
          },
        });
        showToast('发送失败', 2000, 'error');
      } finally {
        isSending.value = false;
      }
    };

    return {
      showEmoji,
      showMore,
      textInputRef,
      canSend,
      inputText,
      inputAreaStyle,
      replyTarget,
      replyPreview,
      clearReply,
      handleTextInput,
      handleInputFocus,
      handleKeyboardChange,
      handleConfirm,
      onEmojiToggle,
      toggleMorePanel,
      openEmojiStore,
      sendTextMessage,
    };
  },
};
</script>

<style lang="scss" scoped>
.chat-input-container {
  position: relative;
}

.input-area {
  position: fixed;
  left: 0;
  right: 0;
  background: #ffffff;
  padding: 12rpx 24rpx;
  border-top: 2rpx solid rgba(0, 0, 0, 0.04);
  box-sizing: border-box;
  z-index: 105;
  transition: bottom 0.3s ease;
  min-height: 96rpx;
}

.reply-bar {
  display: flex;
  align-items: center;
  padding: 12rpx 16rpx;
  margin-bottom: 12rpx;
  background: #f8f9fa;
  border-radius: 12rpx;
  border-left: 6rpx solid #ff7d45;

  .reply-bar-body {
    flex: 1;
    min-width: 0;
  }

  .reply-label {
    display: block;
    font-size: 24rpx;
    color: #576b95;
    font-weight: 500;
  }

  .reply-preview {
    display: block;
    font-size: 24rpx;
    color: #636e72;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .reply-close {
    font-size: 40rpx;
    color: #b2bec3;
    padding: 0 8rpx;
  }
}

.input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 12rpx;
}

.text-input-wrapper {
  flex: 1;
  background: #f5f5f5;
  border-radius: 8rpx;
  padding: 12rpx 20rpx;
}

.text-input {
  width: 100%;
  font-size: 28rpx;
  color: #2d3436;
  min-height: 40rpx;
}

.action-btn {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.action-icon {
  width: 52rpx;
  height: 52rpx;

  &--on {
    opacity: 0.45;
  }
}

.more-panel {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 104;
  background: #ffffff;
}
</style>