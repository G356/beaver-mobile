<template>
  <BeaverLayout title="发帖" :show-back="true" @back="goBack">
    <template #right>
      <view class="nav-btn" :class="{ disabled: !canSubmit }" @click="submit">发布</view>
    </template>
    <view class="form">
      <input v-model="title" class="input" placeholder="标题（可选）" />
      <textarea
        v-model="content"
        class="textarea"
        placeholder="内容"
        :maxlength="2000"
      />
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import { createPostApi } from '@/api/circle'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'CirclePost',
  components: { BeaverLayout },
  setup() {
    const circleId = ref('')
    const title = ref('')
    const content = ref('')
    const submitting = ref(false)

    const canSubmit = computed(() => content.value.trim().length > 0 && !submitting.value)

    onLoad((query) => {
      circleId.value = (query?.circleId as string) || ''
    })

    const submit = async () => {
      if (!canSubmit.value || !circleId.value) return
      submitting.value = true
      try {
        const res = await createPostApi({
          circleId: circleId.value,
          title: title.value.trim() || undefined,
          content: content.value.trim(),
        })
        if (res.code === 0) {
          showToast('发布成功')
          uni.navigateBack()
        }
      } finally {
        submitting.value = false
      }
    }

    return {
      title,
      content,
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
    min-height: 320rpx;
    padding: 20rpx;
    background: #fff;
    border-radius: 12rpx;
    font-size: 28rpx;
  }
}
</style>