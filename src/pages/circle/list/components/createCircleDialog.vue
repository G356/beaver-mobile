<template>
  <BeaverDialog
    v-model="visibleProxy"
    title="创建圈子"
    :show-buttons="false"
    :mask-closable="!submitting"
    @cancel="close"
  >
    <view class="body">
      <view class="avatar-pick" @click="pickAvatar">
        <image
          v-if="avatarPreview"
          :src="avatarPreview"
          class="avatar-img"
          mode="aspectFill"
        />
        <text v-else class="avatar-placeholder">选择头像</text>
      </view>
      <input
        v-model="name"
        class="name-input"
        placeholder="圈子名称"
        :disabled="submitting"
        maxlength="32"
      />
      <view class="actions">
        <view class="btn cancel" :class="{ disabled: submitting }" @click="close">取消</view>
        <view class="btn confirm" :class="{ disabled: submitting }" @click="submit">
          {{ submitting ? '创建中…' : '创建' }}
        </view>
      </view>
    </view>
  </BeaverDialog>
</template>

<script lang="ts">
/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-uniapp
 * https://github.com/beaver-im/beaver-uniapp
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the MIT License.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

import { computed, ref, watch } from 'vue'
import BeaverDialog from '@/component/ui/dialog/index.vue'
import { createCircleApi } from '@/api/circle'
import { uploadFileApi } from '@/api/file'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'CreateCircleDialog',
  components: { BeaverDialog },
  props: {
    modelValue: { type: Boolean, default: false },
  },
  emits: ['update:modelValue', 'created'],
  setup(props, { emit }) {
    const name = ref('')
    const avatarPath = ref('')
    const avatarPreview = ref('')
    const submitting = ref(false)

    const visibleProxy = computed({
      get: () => props.modelValue,
      set: (v: boolean) => emit('update:modelValue', v),
    })

    const reset = () => {
      name.value = ''
      avatarPath.value = ''
      avatarPreview.value = ''
    }

    watch(
      () => props.modelValue,
      open => {
        if (!open) reset()
      },
    )

    const close = () => {
      if (submitting.value) return
      emit('update:modelValue', false)
    }

    const pickAvatar = () => {
      if (submitting.value) return
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album'],
        success: res => {
          const path = res.tempFilePaths?.[0]
          if (!path) return
          avatarPath.value = path
          avatarPreview.value = path
        },
      })
    }

    const submit = async () => {
      const trimmed = name.value.trim()
      if (!trimmed) {
        showToast('请输入圈子名称', 2000, 'none')
        return
      }
      if (submitting.value) return
      submitting.value = true
      try {
        let avatar: string | undefined
        if (avatarPath.value) {
          const up = await uploadFileApi(avatarPath.value)
          if (up.code !== 0 || !up.result?.fileUrl) {
            showToast(up.msg || '头像上传失败', 2000, 'none')
            return
          }
          avatar = up.result.fileUrl
        }
        const res = await createCircleApi({
          name: trimmed,
          avatar,
          joinType: 0,
        })
        if (res.code === 0 && res.result) {
          emit('created', res.result)
          emit('update:modelValue', false)
        } else {
          showToast(res.msg || '创建失败', 2000, 'none')
        }
      } finally {
        submitting.value = false
      }
    }

    return {
      name,
      avatarPreview,
      submitting,
      visibleProxy,
      close,
      pickAvatar,
      submit,
    }
  },
}
</script>

<style lang="less" scoped>
.body {
  padding: 8rpx 0 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
}

.avatar-pick {
  width: 160rpx;
  height: 160rpx;
  border-radius: 24rpx;
  background: #f5f6f7;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  .avatar-img {
    width: 100%;
    height: 100%;
  }

  .avatar-placeholder {
    font-size: 24rpx;
    color: #636e72;
  }
}

.name-input {
  width: 100%;
  box-sizing: border-box;
  padding: 20rpx 24rpx;
  border-radius: 16rpx;
  background: #f5f6f7;
  font-size: 28rpx;
}

.actions {
  width: 100%;
  display: flex;
  gap: 20rpx;

  .btn {
    flex: 1;
    text-align: center;
    padding: 22rpx 0;
    border-radius: 16rpx;
    font-size: 28rpx;

    &.cancel {
      background: #f5f6f7;
      color: #636e72;
    }

    &.confirm {
      background: #ff7d45;
      color: #fff;
    }

    &.disabled {
      opacity: 0.6;
    }
  }
}
</style>