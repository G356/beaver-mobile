<template>
  <view class="bubble reply-bubble" @longpress="$emit('longpress', $event)">
    <view class="reply-quote">
      <text class="reply-quote-label">回复</text>
      <text class="reply-quote-text">{{ originPreview }}</text>
    </view>
    <rich-text v-if="bodyHtml" :nodes="bodyHtml" class="text" />
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'
import { getMsgBodyPreview } from '@/core/business/chat/messagePreview'
import { buildTextRichHtml } from './richText'

export default {
  name: 'ChatMessageReply',
  props: {
    replyMsg: { type: Object, default: () => ({}) },
    isSelf: { type: Boolean, default: false },
  },
  emits: ['longpress'],
  setup(props) {
    const originPreview = computed(() => {
      const origin = props.replyMsg?.originMsg as Record<string, unknown> | undefined
      const preview = getMsgBodyPreview(origin)
      return preview || props.replyMsg?.originMsgId || ''
    })
    const bodyHtml = computed(() => {
      const inner = props.replyMsg?.replyMsg as { textMsg?: { content?: string } } | undefined
      const raw = inner?.textMsg?.content || ''
      if (!raw) return ''
      return buildTextRichHtml(raw, props.isSelf)
    })
    return { originPreview, bodyHtml }
  },
}
</script>

<style lang="less" scoped>
.reply-bubble {
  display: flex;
  flex-direction: column;
  align-items: stretch;

  .reply-quote {
    margin-bottom: 12rpx;
    padding: 12rpx 16rpx;
    border-left: 6rpx solid #ff7d45;
    background: rgba(0, 0, 0, 0.04);
    border-radius: 8rpx;

    .reply-quote-label {
      display: block;
      font-size: 22rpx;
      color: #576b95;
      margin-bottom: 4rpx;
    }

    .reply-quote-text {
      font-size: 24rpx;
      color: #636e72;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .text {
    font-size: 30rpx;
    line-height: 1.4;
    color: #333;
  }
}
</style>