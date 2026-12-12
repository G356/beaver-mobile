<template>
  <BeaverLayout title="加入圈子" :show-back="true" @back="goBack">
    <view class="form">
      <input v-model="inviteCode" class="input" placeholder="邀请码" />
      <view class="btn" @click="resolve">查询</view>
      <view v-if="preview" class="preview">
        <text class="name">{{ preview.name }}</text>
        <text class="sub">{{ preview.memberCount }} 成员 · {{ preview.description }}</text>
        <view v-if="preview.valid && !preview.alreadyJoined" class="btn primary" @click="join">
          加入
        </view>
        <text v-else-if="preview.alreadyJoined" class="hint">已是成员</text>
        <text v-else class="hint">邀请无效</text>
      </view>
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref } from 'vue'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import { joinCircleApi, resolveCircleInviteApi } from '@/api/circle'
import type { IResolveCircleInviteRes } from '@/types/api/circle'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'CircleJoin',
  components: { BeaverLayout },
  setup() {
    const inviteCode = ref('')
    const preview = ref<IResolveCircleInviteRes | null>(null)

    const resolve = async () => {
      const code = inviteCode.value.trim()
      if (!code) return
      const res = await resolveCircleInviteApi(code)
      if (res.code === 0 && res.result) {
        preview.value = res.result
      }
    }

    const join = async () => {
      if (!preview.value) return
      const res = await joinCircleApi({
        inviteCode: preview.value.code || inviteCode.value.trim(),
        circleId: preview.value.circleId,
      })
      if (res.code === 0) {
        showToast('已提交')
        const id = res.result?.circleId || preview.value.circleId
        uni.redirectTo({
          url: `/pages/circle/feed/feed?circleId=${id}&name=${preview.value.name}`,
        })
      }
    }

    return {
      inviteCode,
      preview,
      resolve,
      join,
      goBack: () => uni.navigateBack(),
    }
  },
}
</script>

<style lang="less" scoped>
.form {
  padding: 32rpx;

  .input {
    width: 100%;
    padding: 24rpx;
    background: #fff;
    border-radius: 12rpx;
    margin-bottom: 24rpx;
    font-size: 28rpx;
  }

  .btn {
    text-align: center;
    padding: 24rpx;
    background: #dfe6e9;
    border-radius: 12rpx;
    font-size: 28rpx;

    &.primary {
      margin-top: 24rpx;
      background: #0984e3;
      color: #fff;
    }
  }

  .preview {
    margin-top: 32rpx;
    background: #fff;
    padding: 24rpx;
    border-radius: 16rpx;

    .name {
      display: block;
      font-size: 32rpx;
      font-weight: 600;
    }

    .sub {
      display: block;
      margin-top: 8rpx;
      font-size: 24rpx;
      color: #636e72;
    }

    .hint {
      display: block;
      margin-top: 16rpx;
      color: #636e72;
    }
  }
}
</style>