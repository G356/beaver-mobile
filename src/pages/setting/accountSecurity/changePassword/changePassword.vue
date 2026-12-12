<template>
  <BeaverLayout title="修改密码" :show-back="true" @back="goBack">
    <view class="form">
      <input v-model="oldPassword" class="field" type="password" placeholder="当前密码" />
      <input v-model="newPassword" class="field" type="password" placeholder="新密码（至少13位）" />
      <BeaverButton type="primary" :disabled="submitting" @click="submit">
        确认修改
      </BeaverButton>
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref } from 'vue';
import BeaverLayout from '@/component/ui/layout/layout.vue';
import { BeaverButton } from '@/component';
import { updatePasswordApi } from '@/api/user';
import { showToast } from '@/component/ui/toast/index';

export default {
  name: 'ChangePassword',
  components: { BeaverLayout, BeaverButton },
  setup() {
    const oldPassword = ref('');
    const newPassword = ref('');
    const submitting = ref(false);

    const goBack = () => uni.navigateBack();

    const submit = async () => {
      if (oldPassword.value.length < 1 || newPassword.value.length < 13) {
        showToast('请填写当前密码，且新密码不少于13位');
        return;
      }
      submitting.value = true;
      try {
        const res = await updatePasswordApi({
          oldPassword: oldPassword.value,
          newPassword: newPassword.value,
        });
        if (res.code === 0) {
          showToast('密码已更新');
          setTimeout(() => uni.navigateBack(), 800);
        } else {
          showToast(res.msg || '修改失败');
        }
      } finally {
        submitting.value = false;
      }
    };

    return { oldPassword, newPassword, submitting, goBack, submit };
  },
};
</script>

<style lang="less" scoped>
.form {
  padding: 32rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;

  .field {
    padding: 24rpx;
    background: #f5f6f7;
    border-radius: 12rpx;
    font-size: 28rpx;
  }
}
</style>