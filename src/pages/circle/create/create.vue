<template>
  <BeaverLayout title="创建圈子" :show-back="true" @back="goBack">
    <template #right>
      <view class="nav-btn" :class="{ disabled: !canSubmit }" @click="submit">创建</view>
    </template>
    <view class="form">
      <input v-model="name" class="input" placeholder="圈子名称" />
      <textarea v-model="description" class="textarea" placeholder="简介（可选）" />
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref, computed } from 'vue'
import BeaverLayout from '@/component/layout/layout.vue'
import { createCircleApi } from '@/api/circle'
import { showToast } from '@/component/toast'

export default {
  name: 'CircleCreate',
  components: { BeaverLayout },
  setup() {
    const name = ref('')
    const description = ref('')
    const submitting = ref(false)

    const canSubmit = computed(() => name.value.trim().length > 0 && !submitting.value)

    const submit = async () => {
      if (!canSubmit.value) return
      submitting.value = true
      try {
        const res = await createCircleApi({
          name: name.value.trim(),
          description: description.value.trim() || undefined,
        })
        if (res.code === 0 && res.result) {
          showToast('创建成功')
          uni.redirectTo({
            url: `/pages/circle/feed/feed?circleId=${encodeURIComponent(res.result.circleId)}&name=${encodeURIComponent(res.result.name)}&role=1`,
          })
        }
      } finally {
        submitting.value = false
      }
    }

    return {
      name,
      description,
      canSubmit,
      submit,
      goBack: () => uni.navigateBack(),
    }
  },
}
</script>

<style lang="less" scoped>
.nav-btn {
  font-size: 28rpx;
  color: #0984e3;
  padding: 0 16rpx;

  &.disabled {
    opacity: 0.4;
  }
}

.form {
  padding: 24rpx 32rpx;

  .input {
    width: 100%;
    padding: 20rpx;
    background: #fff;
    border-radius: 12rpx;
    margin-bottom: 16rpx;
    font-size: 28rpx;
  }

  .textarea {
    width: 100%;
    min-height: 200rpx;
    padding: 20rpx;
    background: #fff;
    border-radius: 12rpx;
    font-size: 28rpx;
  }
}
</style>