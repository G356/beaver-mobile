<template>
  <BeaverLayout title="登录设备管理" :show-back="true" @back="goBack">
    <view v-if="loading" class="center">加载中...</view>
    <view v-else-if="devices.length === 0" class="center">暂无设备记录</view>
    <view v-else class="list">
      <view v-for="item in devices" :key="item.deviceId" class="item">
        <view class="info">
          <text class="name">{{ item.deviceName || item.deviceModel || '设备' }}</text>
          <text class="sub">{{ item.deviceOs }} · {{ item.lastLoginTime }}</text>
          <text class="sub">{{ item.isOnline ? '在线' : '离线' }} · {{ item.lastLoginIp }}</text>
        </view>
        <view v-if="item.isOnline" class="kick" @click="kick(item.deviceId)">下线</view>
      </view>
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref, onMounted } from 'vue'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import { getDevicesApi, kickDeviceApi, type IDeviceInfo } from '@/api/auth'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'Devices',
  components: { BeaverLayout },
  setup() {
    const devices = ref<IDeviceInfo[]>([])
    const loading = ref(false)

    const load = async () => {
      loading.value = true
      try {
        const res = await getDevicesApi()
        if (res.code === 0) {
          devices.value = res.result?.devices || []
        }
      } finally {
        loading.value = false
      }
    }

    const kick = async (deviceId: string) => {
      const res = await kickDeviceApi({ deviceId })
      showToast(res.code === 0 ? '已下线' : res.msg || '操作失败', 2000, 'none')
      if (res.code === 0) await load()
    }

    onMounted(() => {
      void load()
    })

    return {
      devices,
      loading,
      goBack: () => uni.navigateBack(),
      kick,
    }
  },
}
</script>

<style lang="less" scoped>
.center {
  padding: 80rpx;
  text-align: center;
  color: #636e72;
}

.list {
  margin: 24rpx;

  .item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #fff;
    border-radius: 16rpx;
    padding: 28rpx;
    margin-bottom: 16rpx;

    .name {
      display: block;
      font-size: 30rpx;
      font-weight: 500;
    }

    .sub {
      display: block;
      margin-top: 8rpx;
      font-size: 24rpx;
      color: #636e72;
    }

    .kick {
      color: #ff5252;
      font-size: 26rpx;
    }
  }
}
</style>