<template>
  <view>
    <view class="chip" @click="openSheet">
      <text class="chip-text">{{ aiStore.selectedModelLabel }}</text>
      <text class="arrow">▼</text>
    </view>
    <view v-if="sheetOpen" class="mask" @click="sheetOpen = false">
      <view class="sheet" @click.stop>
        <text class="sheet-title">选择模型</text>
        <scroll-view scroll-y class="sheet-scroll">
          <text v-if="official.length" class="group">官方模型</text>
          <view
            v-for="item in official"
            :key="'o-' + item.source + item.modelId"
            class="tile"
            @click="pick(item)"
          >
            <text class="name">{{ item.name || item.modelId }}</text>
            <text v-if="selected(item)" class="check">✓</text>
          </view>
          <text v-if="custom.length" class="group">自定义</text>
          <view
            v-for="item in custom"
            :key="'c-' + item.source + item.modelId"
            class="tile"
            @click="pick(item)"
          >
            <text class="name">{{ item.name || item.modelId }}</text>
            <text v-if="selected(item)" class="check">✓</text>
          </view>
          <view v-if="!official.length && !custom.length" class="empty">暂无模型</view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { ref, computed } from 'vue'
import { useAiStore } from '@/pinia/ai/ai'
import type { IAgentModelItem } from '@/types/api/agent'

export default {
  name: 'AiModelPicker',
  setup() {
    const aiStore = useAiStore()
    const sheetOpen = ref(false)

    const official = computed(() => aiStore.models.filter(m => m.source === 'official'))
    const custom = computed(() => aiStore.models.filter(m => m.source === 'custom'))

    const openSheet = async () => {
      if (!aiStore.models.length) {
        await aiStore.loadModels()
      }
      sheetOpen.value = true
    }

    const selected = (item: IAgentModelItem) =>
      item.modelId === aiStore.selectedModelId && item.source === aiStore.selectedModelSource

    const pick = (item: IAgentModelItem) => {
      aiStore.selectModel(item.source, item.modelId)
      sheetOpen.value = false
    }

    return {
      aiStore,
      sheetOpen,
      official,
      custom,
      openSheet,
      selected,
      pick,
    }
  },
}
</script>

<style lang="less" scoped>
.chip {
  display: inline-flex;
  align-items: center;
  max-width: 280rpx;
  padding: 10rpx 20rpx;
  background: #f2f3f7;
  border-radius: 28rpx;

  .chip-text {
    font-size: 24rpx;
    color: #2d3436;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .arrow {
    margin-left: 8rpx;
    font-size: 20rpx;
    color: #636e72;
  }
}

.mask {
  position: fixed;
  inset: 0;
  z-index: 700;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: flex-end;
}

.sheet {
  width: 100%;
  max-height: 70vh;
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  padding: 28rpx 0 48rpx;
}

.sheet-title {
  display: block;
  padding: 0 32rpx 16rpx;
  font-size: 32rpx;
  font-weight: 600;
  color: #2d3436;
}

.sheet-scroll {
  max-height: 56vh;
  padding: 0 16rpx;
}

.group {
  display: block;
  padding: 16rpx 16rpx 8rpx;
  font-size: 24rpx;
  color: #9aa0a6;
  font-weight: 600;
}

.tile {
  display: flex;
  align-items: center;
  padding: 24rpx 16rpx;
  border-bottom: 1rpx solid #f0f0f0;

  .name {
    flex: 1;
    font-size: 28rpx;
    color: #2d3436;
  }

  .check {
    color: #ff7d45;
    font-size: 32rpx;
  }
}

.empty {
  padding: 40rpx;
  text-align: center;
  color: #636e72;
  font-size: 26rpx;
}
</style>