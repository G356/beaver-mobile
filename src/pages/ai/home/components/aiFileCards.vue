<template>
  <view v-if="files.length" class="files">
    <view v-for="file in files" :key="file.path" class="card" @click="$emit('open-path', file.path)">
      <text class="name">{{ file.name }}</text>
      <text class="label">{{ file.label }}</text>
    </view>
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'
import type { IAiToolStep } from '@/types/ai/chat'
import { collectFileCards } from '@/pages/ai/home/utils/toolEvent'

export default {
  name: 'AiFileCards',
  props: {
    tools: { type: Array as () => IAiToolStep[], default: () => [] },
  },
  emits: ['open-path'],
  setup(props) {
    const files = computed(() => collectFileCards(props.tools))
    return { files }
  },
}
</script>

<style lang="less" scoped>
.files {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 12rpx;
}

.card {
  width: 300rpx;
  padding: 16rpx 20rpx;
  background: #f9fafb;
  border: 1rpx solid #ebeef5;
  border-radius: 12rpx;

  .name {
    display: block;
    font-size: 26rpx;
    font-weight: 500;
    color: #2d3436;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .label {
    display: block;
    margin-top: 6rpx;
    font-size: 22rpx;
    color: #636e72;
  }
}
</style>