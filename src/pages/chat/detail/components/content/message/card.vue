<template>
  <view class="bubble card-bubble" @longpress="$emit('longpress', $event)" @click="onOpen">
    <text class="card-type">{{ typeLabel }}</text>
    <text class="card-id">{{ displayTitle }}</text>
    <text v-if="expired" class="card-expired">已过期</text>
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'

export default {
  name: 'ChatMessageCard',
  props: {
    cardMsg: { type: Object, default: () => ({}) },
    isSelf: { type: Boolean, default: false },
  },
  emits: ['longpress'],
  setup(props) {
    const cardType = computed(() => Number(props.cardMsg?.cardType || 0))
    const targetId = computed(() => String(props.cardMsg?.id || ''))

    const typeLabel = computed(() => {
      switch (cardType.value) {
        case 1:
          return '个人名片'
        case 2:
          return '群名片'
        case 3:
          return '圈子名片'
        default:
          return '名片'
      }
    })

    const displayTitle = computed(() => targetId.value || typeLabel.value)

    const expired = computed(() => {
      const exp = Number(props.cardMsg?.expireAt || 0)
      if (exp <= 0) return false
      return Math.floor(Date.now() / 1000) >= exp
    })

    const onOpen = () => {
      if (expired.value) {
        uni.showToast({ title: '名片已过期', icon: 'none' })
        return
      }
      const id = targetId.value
      if (!id) return
      switch (cardType.value) {
        case 1:
          uni.navigateTo({ url: `/pages/contact/detail/detail?id=${id}` })
          break
        case 2:
          uni.navigateTo({ url: `/pages/group/detail/detail?id=${id}` })
          break
        case 3:
          uni.navigateTo({ url: `/pages/circle/detail/detail?id=${id}` })
          break
        default:
          break
      }
    }

    return { typeLabel, displayTitle, expired, onOpen }
  },
}
</script>

<style lang="less" scoped>
.card-bubble {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 280rpx;
}

.card-type {
  font-size: 24rpx;
  opacity: 0.7;
}

.card-id {
  margin-top: 8rpx;
  font-size: 30rpx;
  font-weight: 500;
}

.card-expired {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #e17055;
}
</style>