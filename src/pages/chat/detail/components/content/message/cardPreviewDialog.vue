<template>
  <view v-if="modelValue" class="overlay" @click="close">
    <view class="sheet" @click.stop>
      <text class="type">{{ typeLabel }}</text>
      <view v-if="loading" class="center">加载中…</view>
      <view v-else-if="error" class="center err">{{ error }}</view>
      <template v-else>
        <BeaverImage
          v-if="avatar"
          :file-name="avatar"
          mode="aspectFill"
          image-class="avatar"
        />
        <view v-else class="avatar placeholder" />
        <text class="name">{{ name }}</text>
        <text class="desc">{{ desc }}</text>
      </template>
      <view v-if="!loading" class="actions">
        <view class="btn ghost" @click="close">关闭</view>
        <view
          v-if="!error && !expired"
          class="btn primary"
          :class="{ disabled: joining }"
          @click="onPrimary"
        >
          {{ joining ? '处理中…' : primaryText }}
        </view>
      </view>
    </view>
  </view>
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
import BeaverImage from '@/component/ui/image/image.vue'
import type { ICardMsg } from '@/types/ajax/chat'
import { getCircleDetailApi, joinCircleApi, resolveCircleInviteApi } from '@/api/circle'
import { getGroupInfoApi, joinGroupApi, resolveGroupInviteApi } from '@/api/group'
import { useFriendStore } from '@/pinia/friend/friend'
import { useGroupStore } from '@/pinia/group/group'
import { useAppStore } from '@/pinia/app/app'
import { userService } from '@/core/database/services/user/user'
import { buildGroupConversationId, normalizeGroupId } from '@/core/business/group/group'
import { showToast } from '@/component/ui/toast/index'

function cardTypeLabel(cardType: number) {
  switch (cardType) {
    case 1:
      return '个人名片'
    case 2:
      return '群名片'
    case 3:
      return '圈子名片'
    default:
      return '名片'
  }
}

function isCardExpired(msg: ICardMsg | null) {
  const exp = Number(msg?.expireAt || 0)
  if (exp <= 0) return false
  return Math.floor(Date.now() / 1000) >= exp
}

export default {
  name: 'CardPreviewDialog',
  components: { BeaverImage },
  props: {
    modelValue: { type: Boolean, default: false },
    cardMsg: { type: Object as () => ICardMsg | null, default: null },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const friendStore = useFriendStore()
    const groupStore = useGroupStore()
    const appStore = useAppStore()

    const loading = ref(false)
    const joining = ref(false)
    const error = ref('')
    const name = ref('')
    const avatar = ref('')
    const desc = ref('')
    const alreadyJoined = ref(false)
    const isFriend = ref(false)
    const resolvedId = ref('')
    const inviteToken = ref('')

    const cardType = computed(() => Number(props.cardMsg?.cardType || 0))
    const typeLabel = computed(() => cardTypeLabel(cardType.value))
    const expired = computed(() => isCardExpired(props.cardMsg))

    const entityId = computed(() => resolvedId.value || String(props.cardMsg?.id || ''))
    const groupId = computed(() => normalizeGroupId(entityId.value))

    const primaryText = computed(() => {
      if (cardType.value === 1) return isFriend.value ? '发消息' : '查看资料'
      if (cardType.value === 2 || cardType.value === 3) {
        return alreadyJoined.value ? (cardType.value === 2 ? '进入群聊' : '进入圈子') : '加入'
      }
      return '关闭'
    })

    const close = () => emit('update:modelValue', false)

    const loadByInvite = async () => {
      if (cardType.value === 2) {
        const res = await resolveGroupInviteApi({ code: inviteToken.value })
        if (res.code !== 0 || !res.result) {
          error.value = res.msg || '邀请无效或已失效'
          return
        }
        const data = res.result
        if (!data.valid && !data.alreadyJoined) {
          error.value = res.msg || '邀请无效或已失效'
          return
        }
        resolvedId.value = data.groupId
        name.value = data.title || '群聊'
        avatar.value = data.avatar || ''
        desc.value = data.notice || `${data.memberCount} 位成员`
        const conv = buildGroupConversationId(data.groupId)
        alreadyJoined.value =
          !!data.alreadyJoined || !!groupStore.getGroupById(conv)
        return
      }
      if (cardType.value === 3) {
        const res = await resolveCircleInviteApi(inviteToken.value)
        if (res.code !== 0 || !res.result) {
          error.value = res.msg || '邀请无效或已失效'
          return
        }
        const data = res.result
        if (!data.valid && !data.alreadyJoined) {
          error.value = res.msg || '邀请无效或已失效'
          return
        }
        resolvedId.value = data.circleId
        name.value = data.name || '圈子'
        avatar.value = data.avatar || ''
        desc.value = data.description || `${data.memberCount} 位成员`
        alreadyJoined.value = !!data.alreadyJoined
      }
    }

    const load = async () => {
      const msg = props.cardMsg
      if (!msg) return
      loading.value = true
      error.value = ''
      name.value = typeLabel.value
      avatar.value = ''
      desc.value = ''
      alreadyJoined.value = false
      isFriend.value = false
      resolvedId.value = msg.id || ''
      inviteToken.value = String(msg.inviteToken || '').trim()

      try {
        if (expired.value) return

        if (
          inviteToken.value &&
          !msg.id &&
          (cardType.value === 2 || cardType.value === 3)
        ) {
          await loadByInvite()
          return
        }
        if (!msg.id && !inviteToken.value) {
          error.value = '名片信息不完整'
          return
        }

        if (cardType.value === 1) {
          const user = userService.get(msg.id)
          name.value = user?.nickname || '用户'
          avatar.value = user?.fileName || ''
          desc.value = '个人名片'
          isFriend.value = !!friendStore.getFriendByUserId(msg.id)
          return
        }

        if (cardType.value === 2) {
          const conv = buildGroupConversationId(groupId.value || msg.id)
          const cached = groupStore.getGroupById(conv)
          if (cached?.title) {
            name.value = cached.title
            avatar.value = cached.avatar || ''
            desc.value = '群名片'
            alreadyJoined.value = true
          }
          const res = await getGroupInfoApi({ groupId: groupId.value || msg.id })
          if (res.code === 0 && res.result) {
            const info = res.result
            resolvedId.value = info.groupId || groupId.value
            name.value = info.title || name.value || '群聊'
            avatar.value = info.avatar || avatar.value
            desc.value = info.notice || (info.memberCount ? `${info.memberCount} 位成员` : '群名片')
            alreadyJoined.value = !!groupStore.getGroupById(buildGroupConversationId(resolvedId.value))
          } else if (inviteToken.value) {
            await loadByInvite()
          } else if (!alreadyJoined.value) {
            error.value = res.msg || '获取群信息失败'
          }
          return
        }

        if (cardType.value === 3) {
          const res = await getCircleDetailApi(msg.id)
          if (res.code === 0 && res.result) {
            const detail = res.result
            resolvedId.value = detail.circleId
            name.value = detail.name || '圈子'
            avatar.value = detail.avatar || ''
            desc.value =
              detail.description || `${detail.memberCount} 位成员`
            alreadyJoined.value = detail.role > 0
          } else if (inviteToken.value) {
            await loadByInvite()
          } else {
            error.value = res.msg || '获取圈子信息失败'
          }
          return
        }

        error.value = '暂不支持该名片类型'
      } catch {
        error.value = '加载失败'
      } finally {
        loading.value = false
      }
    }

    watch(
      () => props.modelValue,
      open => {
        if (open) void load()
      },
    )

    const goContact = () => {
      const uid = props.cardMsg?.id
      if (!uid) return
      close()
      uni.navigateTo({ url: `/pages/contact/detail/detail?id=${encodeURIComponent(uid)}` })
    }

    const goGroupChat = () => {
      const conv = buildGroupConversationId(resolvedId.value || props.cardMsg?.id || '')
      close()
      uni.navigateTo({ url: `/pages/chat/detail/detail?id=${encodeURIComponent(conv)}` })
    }

    const goCircle = () => {
      const id = entityId.value
      close()
      uni.navigateTo({
        url: `/pages/circle/join/join?circleId=${encodeURIComponent(id)}`,
      })
    }

    const onPrimary = async () => {
      if (joining.value || expired.value || error.value) return
      const msg = props.cardMsg
      if (!msg) return

      if (cardType.value === 1) {
        goContact()
        return
      }

      if (alreadyJoined.value) {
        if (cardType.value === 2) goGroupChat()
        else if (cardType.value === 3) goCircle()
        return
      }

      joining.value = true
      try {
        if (cardType.value === 2) {
          const res = await joinGroupApi({
            groupId: groupId.value || undefined,
            inviteCode: inviteToken.value || undefined,
          })
          if (res.code !== 0) {
            showToast(res.msg || '加入失败', 2000, 'none')
            return
          }
          const status = res.result?.status ?? 1
          if (status === 0) {
            showToast('申请已提交，等待管理员审批', 2000, 'none')
            close()
            return
          }
          showToast('已加入群聊', 1500, 'none')
          await groupStore.loadFromLocal()
          await appStore.refreshData()
          const joined = res.result?.groupId || groupId.value
          close()
          uni.navigateTo({
            url: `/pages/chat/detail/detail?id=${encodeURIComponent(buildGroupConversationId(joined))}`,
          })
        } else if (cardType.value === 3) {
          const res = await joinCircleApi({
            circleId: entityId.value || undefined,
            inviteCode: inviteToken.value || undefined,
          })
          if (res.code !== 0) {
            showToast(res.msg || '加入失败', 2000, 'none')
            return
          }
          const status = res.result?.status ?? 1
          if (status === 0) {
            showToast('申请已提交，等待圈主审批', 2000, 'none')
            close()
            return
          }
          const circleId = res.result?.circleId || entityId.value
          showToast('已加入圈子', 1500, 'none')
          close()
          uni.navigateTo({
            url: `/pages/circle/join/join?circleId=${encodeURIComponent(circleId)}`,
          })
        }
      } catch {
        showToast('加入失败', 2000, 'none')
      } finally {
        joining.value = false
      }
    }

    return {
      loading,
      joining,
      error,
      name,
      avatar,
      desc,
      typeLabel,
      expired,
      primaryText,
      close,
      onPrimary,
    }
  },
}
</script>

<style lang="less" scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 6000;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48rpx;
}

.sheet {
  width: 100%;
  max-width: 600rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 40rpx 32rpx 32rpx;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.type {
  font-size: 24rpx;
  color: #b2bec3;
  margin-bottom: 24rpx;
}

.center {
  padding: 32rpx 0;
  font-size: 28rpx;
  color: #636e72;

  &.err {
    color: #e17055;
  }
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 16rpx;
  margin-bottom: 20rpx;

  &.placeholder {
    background: #f1f2f6;
  }
}

.name {
  font-size: 34rpx;
  font-weight: 600;
  color: #2d3436;
}

.desc {
  margin-top: 12rpx;
  font-size: 26rpx;
  color: #636e72;
  text-align: center;
}

.actions {
  margin-top: 36rpx;
  width: 100%;
  display: flex;
  gap: 20rpx;
}

.btn {
  flex: 1;
  text-align: center;
  padding: 22rpx 0;
  border-radius: 16rpx;
  font-size: 28rpx;

  &.ghost {
    background: #f5f6f7;
    color: #636e72;
  }

  &.primary {
    background: #ff7d45;
    color: #fff;
  }

  &.disabled {
    opacity: 0.65;
  }
}
</style>