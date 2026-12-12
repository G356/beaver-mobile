<template>
  <view v-if="visible && artifact" class="mask" @click="close">
    <view class="sheet" @click.stop>
      <view class="head">
        <text class="title">{{ artifact.name }}</text>
        <text class="close" @click="close">×</text>
      </view>
      <scroll-view scroll-y class="body">
        <text class="md-text">{{ artifact.content || '（无预览内容）' }}</text>
      </scroll-view>
    </view>
  </view>
</template>

<script lang="ts">
import type { IAiArtifact } from '@/types/ai/chat'

export default {
  name: 'AiArtifactSheet',
  props: {
    visible: { type: Boolean, default: false },
    artifact: { type: Object as () => IAiArtifact | null, default: null },
  },
  emits: ['close'],
  setup(_, { emit }) {
    const close = () => emit('close')
    return { close }
  },
}
</script>

<style lang="less" scoped>
.mask {
  position: fixed;
  inset: 0;
  z-index: 600;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: flex-end;
}

.sheet {
  width: 100%;
  max-height: 85vh;
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  display: flex;
  flex-direction: column;
}

.head {
  display: flex;
  align-items: center;
  padding: 24rpx 32rpx;

  .title {
    flex: 1;
    font-size: 32rpx;
    font-weight: 600;
    color: #2d3436;
  }

  .close {
    font-size: 44rpx;
    color: #636e72;
    padding: 0 8rpx;
  }
}

.body {
  flex: 1;
  min-height: 200rpx;
  max-height: 70vh;
  padding: 0 32rpx 48rpx;
  box-sizing: border-box;
}

.md-text {
  font-size: 28rpx;
  line-height: 1.6;
  color: #2d3436;
  white-space: pre-wrap;
  word-break: break-word;
}

.html-wrap {
  width: 100%;
  min-height: 200rpx;
}
</style>