<template>
  <view class="chat-input-container">
    <view class="input-area" :style="inputAreaStyle">
      <view v-if="mentionOpen && mentionList.length" class="mention-panel">
        <view class="mention-panel-header">
          <text class="mention-panel-title">提及成员</text>
          <text class="mention-panel-hint">点击插入 @</text>
        </view>
        <scroll-view scroll-y class="mention-panel-list" :style="{ height: mentionListHeight }">
          <view
            v-for="item in mentionList"
            :key="item.key"
            class="mention-item"
            @tap.stop="pickMention(item)"
          >
            <view v-if="item.atAll" class="mention-avatar mention-avatar--all">
              <text class="mention-all-icon">@</text>
            </view>
            <view v-else class="mention-avatar">
              <BeaverAvatar :user-id="item.userId || ''" :file-name="item.avatar" :size-rpx="60" />
            </view>
            <text class="mention-name">{{ item.name }}</text>
            <text v-if="item.tag" class="mention-tag" :class="`mention-tag--${item.tagType}`">{{ item.tag }}</text>
          </view>
        </scroll-view>
      </view>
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
            @blur="handleInputBlur"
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
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-uniapp
 * https://github.com/beaver-im/beaver-uniapp
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 Apache-2.0 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the Apache License, Version 2.0.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

import { computed, nextTick, onUnmounted, ref } from 'vue';
import type { PropType } from 'vue';
import { usePageChatStore } from '@/pinia/page/pageChat/pageChat';
import { useGroupMemberStore } from '@/pinia/group/groupMember';
import { useUserStore } from '@/pinia/user/user';
import { StorageUtil } from '@/utils/storage/storageUtil';
import { parseGroupIdFromConversation } from '@/core/business/group/group';
import {
  buildMentionCandidates,
  canMentionAllMembers,
} from '@/core/business/chat/mention';
import type { IMentionCandidate } from '@/core/business/chat/mention';
import Logger from '@/utils/logger/logger';
import { showToast } from '@/component/ui/toast/index';
import { BeaverAvatar } from '@/component';
import emojiPopup from './popup/emojiPanel.vue';
import optionPopup from './popup/morePanel.vue';
import { getMsgBodyPreview } from '@/core/business/chat/messagePreview';

export default {
  name: 'inputBar',
  components: {
    BeaverAvatar,
    emojiPopup,
    optionPopup,
  },
  props: {
    chatType: {
      type: String as PropType<'single' | 'group'>,
      default: 'single',
    },
  },
  setup(props) {
    const logger = new Logger('聊天输入栏');
    const pageChatStore = usePageChatStore();
    const groupMemberStore = useGroupMemberStore();
    const userStore = useUserStore();
    const textInputRef = ref<any>(null);
    const isSending = ref(false);
    const mentionOpen = ref(false);
    const mentionQuery = ref('');
    const mentionRange = ref<{ start: number; end: number } | null>(null);
    let inputSyncTimer: ReturnType<typeof setTimeout> | null = null;
    let mentionBlurTimer: ReturnType<typeof setTimeout> | null = null;
    let loadingGroupId = '';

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

    // @ 提及仅支持群聊会话（圈子会话服务端无 @ 语义）
    const groupId = computed(() => {
      if (props.chatType !== 'group') return '';
      return parseGroupIdFromConversation(pageChatStore.conversationId) || '';
    });
    const selfId = computed(
      () => userStore.userInfo?.userId || StorageUtil.getString('userId') || '',
    );
    const mentionMembers = computed(() => {
      if (!groupId.value) return [];
      void groupMemberStore.version;
      return groupMemberStore.getMembersByGroupId(groupId.value);
    });
    const canMentionAll = computed(() =>
      canMentionAllMembers(mentionMembers.value, selfId.value),
    );
    const mentionList = computed<IMentionCandidate[]>(() => {
      if (!groupId.value) return [];
      return buildMentionCandidates(
        mentionMembers.value,
        mentionQuery.value,
        selfId.value,
        canMentionAll.value,
      );
    });
    const mentionListHeight = computed(
      () => `${Math.min(mentionList.value.length, 5) * 88}rpx`,
    );

    const closeMention = () => {
      mentionOpen.value = false;
      mentionQuery.value = '';
      mentionRange.value = null;
    };

    const clearTimers = () => {
      if (inputSyncTimer) {
        clearTimeout(inputSyncTimer);
        inputSyncTimer = null;
      }
      if (mentionBlurTimer) {
        clearTimeout(mentionBlurTimer);
        mentionBlurTimer = null;
      }
    };

    const ensureMentionMembers = async (id: string) => {
      if (!id || loadingGroupId === id) return;
      if (groupMemberStore.getMembersByGroupId(id).length) return;
      loadingGroupId = id;
      try {
        await groupMemberStore.init(id);
      } catch (error) {
        logger.error({
          text: '加载群成员失败',
          data: { groupId: id, error: (error as Error)?.message },
        });
      } finally {
        if (loadingGroupId === id) loadingGroupId = '';
      }
    };

    const detectMentionQuery = (text: string, cursor: number) => {
      if (!groupId.value || props.chatType !== 'group') return null;
      const limit = Math.max(0, Math.min(cursor, text.length));
      const before = text.slice(0, limit);
      const matched = before.match(/@([^\s@]*)$/);
      if (!matched || matched.index === undefined) return null;
      return { query: matched[1], start: matched.index, end: before.length };
    };

    const updateMentionPanel = (text: string, cursor: number) => {
      const caret = detectMentionQuery(text, cursor);
      if (!caret) {
        closeMention();
        return;
      }
      mentionQuery.value = caret.query;
      mentionRange.value = { start: caret.start, end: caret.end };
      mentionOpen.value = true;
      void ensureMentionMembers(groupId.value);
    };

    const pickMention = (item: IMentionCandidate) => {
      const range = mentionRange.value;
      const current = pageChatStore.inputText;
      if (!range) return;
      const start = Math.min(Math.max(range.start, 0), current.length);
      const end = Math.min(Math.max(range.end, start), current.length);
      const before = current.slice(0, start);
      const after = current.slice(end);
      const suffix = after && /^\s/.test(after) ? '' : ' ';
      const nextText = `${before}@${item.name}${suffix}${after}`;
      flushInputText(nextText);
      pageChatStore.addMentionTarget({
        name: item.name,
        userId: item.atAll ? undefined : item.userId,
        atAll: item.atAll ? true : undefined,
      });
      closeMention();
      nextTick(() => {
        textInputRef.value?.focus?.();
      });
    };

    const readInputValue = (e: unknown): string => {
      if (typeof e === 'string') return e;
      const evt = e as { detail?: { value?: unknown }; target?: { value?: unknown } };
      const raw = evt?.detail?.value ?? evt?.target?.value;
      return typeof raw === 'string' ? raw : '';
    };

    const readCursor = (e: unknown, value: string): number => {
      const evt = e as {
        detail?: { cursor?: unknown };
        target?: { selectionStart?: unknown };
      };
      const detailCursor = evt?.detail?.cursor;
      if (typeof detailCursor === 'number') return detailCursor;
      const selectionStart = evt?.target?.selectionStart;
      if (typeof selectionStart === 'number') return selectionStart;
      return value.length;
    };

    const flushInputText = (value: string) => {
      if (inputSyncTimer) {
        clearTimeout(inputSyncTimer);
        inputSyncTimer = null;
      }
      pageChatStore.manageInputText('set', value);
    };

    const scheduleInputTextSync = (value: string) => {
      if (inputSyncTimer) clearTimeout(inputSyncTimer);
      inputSyncTimer = setTimeout(() => {
        inputSyncTimer = null;
        pageChatStore.manageInputText('set', value);
      }, 100);
    };

    const handleTextInput = (e: unknown) => {
      const value = readInputValue(e);
      updateMentionPanel(value, readCursor(e, value));
      scheduleInputTextSync(value);
    };

    const handleInputFocus = () => {
      if (mentionBlurTimer) {
        clearTimeout(mentionBlurTimer);
        mentionBlurTimer = null;
      }
      pageChatStore.toggleInputFocus();
    };

    const handleInputBlur = () => {
      if (mentionBlurTimer) clearTimeout(mentionBlurTimer);
      mentionBlurTimer = setTimeout(() => {
        mentionBlurTimer = null;
        closeMention();
      }, 200);
    };

    const handleKeyboardChange = (e: { detail: { height: number } }) => {
      const height = e.detail.height === 0 ? 0 : e.detail.height * 2 - 25;
      pageChatStore.updateKeyboardHeight(height);
    };

    const handleConfirm = (e?: unknown) => {
      if (e !== undefined) {
        flushInputText(readInputValue(e));
      }
      if (canSend.value) {
        sendTextMessage();
      }
    };

    const onEmojiToggle = () => {
      closeMention();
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
      closeMention();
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
          if (inputSyncTimer) {
            clearTimeout(inputSyncTimer);
            inputSyncTimer = null;
          }
          pageChatStore.manageInputText('clear');
          closeMention();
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

    onUnmounted(() => {
      clearTimers();
    });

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
      mentionOpen,
      mentionList,
      mentionListHeight,
      pickMention,
      handleTextInput,
      handleInputFocus,
      handleInputBlur,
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

.mention-panel {
  margin-bottom: 12rpx;
  background: #ffffff;
  border: 2rpx solid #ebedf1;
  border-radius: 20rpx;
  box-shadow: 0 12rpx 36rpx rgba(31, 35, 41, 0.14);
  overflow: hidden;
}

.mention-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 24rpx 12rpx;
  border-bottom: 2rpx solid #f2f4f7;

  .mention-panel-title {
    font-size: 22rpx;
    font-weight: 600;
    color: #636e72;
  }

  .mention-panel-hint {
    font-size: 20rpx;
    color: #b2bec3;
  }
}

.mention-panel-list {
  box-sizing: border-box;
  padding: 8rpx 0;
}

.mention-item {
  display: flex;
  align-items: center;
  gap: 18rpx;
  height: 88rpx;
  padding: 0 24rpx;
  box-sizing: border-box;

  &:active {
    background: #fff4ee;
  }
}

.mention-avatar {
  width: 60rpx;
  height: 60rpx;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 14rpx;
  background: #f5f7fa;

  &--all {
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #ff9a6b, #ff7d45);
    color: #ffffff;
  }
}

.mention-all-icon {
  font-size: 34rpx;
  font-weight: 700;
  line-height: 1;
}

.mention-name {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  font-weight: 500;
  color: #2d3436;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mention-tag {
  flex-shrink: 0;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  line-height: 1.3;

  &--owner {
    background: #fff0e8;
    color: #f0642d;
  }

  &--admin {
    background: #edf3ff;
    color: #4b7be5;
  }

  &--bot {
    background: #f0ebff;
    color: #7b5ce6;
  }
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