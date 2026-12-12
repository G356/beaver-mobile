<template>
  <view v-if="tools.length" class="tool-block">
    <view class="tool-head" @click="open = !open">
      <text class="tool-title">{{ title }}</text>
      <text class="chevron">{{ open ? '▲' : '▼' }}</text>
    </view>
    <view v-if="open" class="tool-list">
      <view v-for="step in tools" :key="step.id" class="tool-step">
        <view class="row">
          <text class="label">{{ step.label }}</text>
          <text class="status" :class="step.status">{{ statusText(step.status) }}</text>
        </view>
        <text v-if="detailOf(step)" class="detail">{{ detailOf(step) }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { ref, computed } from 'vue'
import type { IAiToolStep, AiToolStatus } from '@/types/ai/chat'

export default {
  name: 'AiToolBlock',
  props: {
    tools: { type: Array as () => IAiToolStep[], default: () => [] },
  },
  setup(props) {
    const open = ref(false)

    const title = computed(() => {
      const count = props.tools.length
      if (props.tools.some(t => t.status === 'running')) return `进行中 · ${count} 步`
      if (props.tools.some(t => t.status === 'error')) return `过程 · ${count} 步，有失败`
      return `过程 · ${count} 步`
    })

    const statusText = (s: AiToolStatus) => {
      if (s === 'running') return '进行中'
      if (s === 'error') return '失败'
      return '完成'
    }

    const detailOf = (tool: IAiToolStep) => {
      const text = (tool.path || tool.inputText).replace(/\s+/g, ' ').trim()
      if (text.length <= 96) return text
      return `${text.slice(0, 96)}…`
    }

    return { open, title, statusText, detailOf }
  },
}
</script>

<style lang="less" scoped>
.tool-block {
  margin-top: 12rpx;

  .tool-head {
    display: flex;
    align-items: center;
    gap: 8rpx;

    .tool-title {
      font-size: 24rpx;
      color: #636e72;
    }

    .chevron {
      font-size: 20rpx;
      color: #636e72;
    }
  }

  .tool-step {
    margin-top: 12rpx;
    padding: 16rpx;
    background: #f9fafb;
    border: 1rpx solid #ebeef5;
    border-radius: 12rpx;

    .row {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .label {
        font-size: 26rpx;
        font-weight: 500;
        color: #2d3436;
      }

      .status {
        font-size: 22rpx;
        color: #636e72;

        &.running {
          color: #ff7d45;
        }

        &.error {
          color: #e74c3c;
        }
      }
    }

    .detail {
      display: block;
      margin-top: 8rpx;
      font-size: 22rpx;
      color: #636e72;
      word-break: break-all;
    }
  }
}
</style>