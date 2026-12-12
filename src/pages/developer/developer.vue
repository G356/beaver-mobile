<template>
  <BeaverLayout title="开发者选项" :show-back="true" @back="goBack">
    <!-- #ifdef H5 -->
    <view class="panel">
      <text class="hint">H5 环境由构建时的 src/env.json 决定，不支持运行时改地址。</text>
      <text class="hint">切换环境请执行 node upload.js dev|test|prod 后重新编译。</text>
    </view>
    <!-- #endif -->
    <!-- #ifndef H5 -->
    <view class="panel">
      <view class="row">
        <text class="label">API</text>
        <text class="value">{{ baseUrl }}</text>
      </view>
      <view class="row">
        <text class="label">WS</text>
        <text class="value">{{ ws }}</text>
      </view>
      <text class="hint">修改环境请在本机执行 node upload.js 后重新编译小程序。</text>
    </view>
    <!-- #endif -->
  </BeaverLayout>
</template>

<script lang="ts">
import BeaverLayout from '@/component/ui/layout/layout.vue'
import { baseUrl, ws } from '@/env.json'

export default {
  name: 'DeveloperPage',
  components: { BeaverLayout },
  setup() {
    const goBack = () => uni.navigateBack()
    return { baseUrl, ws, goBack }
  },
}
</script>

<style lang="less" scoped>
.panel {
  padding: 32rpx;
}

.row {
  display: flex;
  margin-bottom: 24rpx;

  .label {
    width: 80rpx;
    font-size: 26rpx;
    color: #636e72;
  }

  .value {
    flex: 1;
    font-size: 26rpx;
    color: #2d3436;
    word-break: break-all;
  }
}

.hint {
  display: block;
  margin-top: 24rpx;
  font-size: 24rpx;
  line-height: 1.6;
  color: #636e72;
}
</style>