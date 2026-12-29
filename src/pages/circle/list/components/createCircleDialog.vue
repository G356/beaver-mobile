<template>
  <BeaverDialog
    v-model="visibleProxy"
    title="创建圈子"
    :show-buttons="false"
    :mask-closable="!submitting"
    @cancel="close"
  >
    <view class="form">
      <text class="label">圈子头像</text>
      <view class="avatar-pick" @click="pickAvatar">
        <view v-if="uploading" class="avatar-uploading">
          <view class="spinner" />
        </view>
        <BeaverImage
          v-else-if="avatar"
          :file-name="avatar"
          mode="aspectFill"
          image-class="avatar-img"
        />
        <template v-else>
          <image src="/static/img/common/add-gray.svg" class="add-icon" mode="aspectFit" />
          <text class="avatar-tip">上传头像</text>
        </template>
      </view>

      <text class="label label-name">圈子名称</text>
      <view class="name-field">
        <input
          v-model="name"
          class="name-input"
          placeholder="例如：前端交流圈"
          placeholder-style="color: #B2BEC3"
          :disabled="submitting"
          maxlength="32"
        />
      </view>

      <text v-if="!avatar" class="avatar-hint">头像可选，创建后可随时修改</text>

      <view v-if="submitting" class="submitting">
        <view class="spinner" />
        <text class="submitting-text">创建中...</text>
      </view>

      <view class="actions">
        <view class="btn cancel" :class="{ disabled: submitting }" @click="close">取消</view>
        <view class="btn confirm" :class="{ disabled: !canSubmit }" @click="submit">创建</view>
      </view>
    </view>
  </BeaverDialog>
</template>

<script lang="ts">
/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-uniapp
 * https://github.com/beaver-im/beaver-uniapp
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 Apache-2.0 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the Apache License, Version 2.0.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

import { computed, ref, watch } from 'vue'
import BeaverDialog from '@/component/ui/dialog/index.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import { createCircleApi } from '@/api/circle'
import { openAlbum, CompressMode } from '@/common/upload/upload'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'CreateCircleDialog',
  components: { BeaverDialog, BeaverImage },
  props: {
    modelValue: { type: Boolean, default: false },
  },
  emits: ['update:modelValue', 'created'],
  setup(props, { emit }) {
    const name = ref('')
    const avatar = ref('')
    const submitting = ref(false)
    const uploading = ref(false)

    const visibleProxy = computed({
      get: () => props.modelValue,
      set: (v: boolean) => emit('update:modelValue', v),
    })

    const canSubmit = computed(
      () => name.value.trim().length > 0 && !submitting.value && !uploading.value,
    )

    const reset = () => {
      name.value = ''
      avatar.value = ''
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
      if (submitting.value || uploading.value) return
      uploading.value = true
      openAlbum('album', 1, CompressMode.CUSTOM, 150 * 1024)
        .then((result: any) => {
          if (!props.modelValue) return
          if (!result?.fileName) {
            showToast('头像上传失败', 2000, 'none')
            return
          }
          avatar.value = result.fileName
        })
        .catch((err: any) => {
          const msg = String(err?.errMsg || err?.message || '')
          if (msg.includes('cancel')) return
          showToast('头像上传失败', 2000, 'none')
        })
        .finally(() => {
          uploading.value = false
        })
    }

    const submit = async () => {
      if (!canSubmit.value) return
      submitting.value = true
      try {
        const res = await createCircleApi({
          name: name.value.trim(),
          avatar: avatar.value || undefined,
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
      avatar,
      submitting,
      uploading,
      canSubmit,
      visibleProxy,
      close,
      pickAvatar,
      submit,
    }
  },
}
</script>

<style lang="less" scoped>
.form {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
}

.label {
  font-size: 26rpx;
  font-weight: 500;
  color: #2d3436;

  &.label-name {
    margin-top: 32rpx;
  }
}

.avatar-pick {
  margin-top: 16rpx;
  width: 144rpx;
  height: 144rpx;
  box-sizing: border-box;
  border-radius: 24rpx;
  background: #f9fafb;
  border: 1px solid #d8dee6;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  .avatar-img {
    width: 100%;
    height: 100%;
    display: block;
  }

  .avatar-uploading {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .add-icon {
    width: 32rpx;
    height: 32rpx;
  }

  .avatar-tip {
    margin-top: 8rpx;
    font-size: 22rpx;
    color: #636e72;
  }
}

.name-field {
  margin-top: 16rpx;
  width: 100%;
  box-sizing: border-box;
  padding: 20rpx 24rpx;
  border-radius: 24rpx;
  background: #f9fafb;
  border: 1px solid #ebeef5;

  .name-input {
    width: 100%;
    height: 40rpx;
    line-height: 40rpx;
    font-size: 28rpx;
    color: #2d3436;
  }
}

.avatar-hint {
  margin-top: 16rpx;
  font-size: 22rpx;
  color: #b2bec3;
}

.spinner {
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 125, 69, 0.2);
  border-top-color: #ff7d45;
  animation: circle-dialog-spin 0.8s linear infinite;
}

.submitting {
  margin-top: 24rpx;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;

  .submitting-text {
    margin-left: 16rpx;
    font-size: 24rpx;
    color: #636e72;
  }
}

@keyframes circle-dialog-spin {
  to {
    transform: rotate(360deg);
  }
}

.actions {
  width: 100%;
  display: flex;

  .btn {
    flex: 1;
    height: 80rpx;
    border-radius: 24rpx;
    font-size: 28rpx;
    font-weight: 500;
    display: flex;
    align-items: center;
    justify-content: center;

    &.cancel {
      background: #f9fafb;
      color: #636e72;
      margin-right: 24rpx;
    }

    &.confirm {
      background: linear-gradient(135deg, #ff7d45 0%, #e86835 100%);
      color: #fff;
      box-shadow: 0 8rpx 24rpx rgba(255, 125, 69, 0.15);
    }

    &.disabled {
      opacity: 0.5;
    }
  }
}
</style>
