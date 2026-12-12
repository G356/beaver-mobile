<template>
  <view
    class="bubble card-bubble"
    :class="{ expired }"
    @longpress="$emit('longpress', $event)"
    @click="onOpen"
  >
    <view class="row">
      <BeaverImage
        v-if="avatar"
        :file-name="avatar"
        mode="aspectFill"
        image-class="thumb"
      />
      <view v-else class="thumb placeholder" />
      <view class="meta">
        <text class="title">{{ loading ? '加载中...' : title }}</text>
        <text class="sub">{{
          expired ? '名片已过期' : subtitle || typeLabel
        }}</text>
      </view>
    </view>
    <view class="divider" />
    <text class="foot">{{ typeLabel }}</text>
    <cardPreviewDialog v-model="previewOpen" :card-msg="cardMsgTyped" />
  </view>
</template>

<script lang="ts">
import { computed, ref, watch } from 'vue'
import BeaverImage from '@/component/ui/image/image.vue'
import cardPreviewDialog from './cardPreviewDialog.vue'
import type { ICardMsg } from '@/types/ajax/chat'
import { getCircleDetailApi } from '@/api/circle'
import { useGroupStore } from '@/pinia/group/group'
import { userService } from '@/core/database/services/user/user'
import { buildGroupConversationId, normalizeGroupId } from '@/core/business/group/group'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'ChatMessageCard',
  components: { BeaverImage, cardPreviewDialog },
  props: {
    cardMsg: { type: Object, default: () => ({}) },
    isSelf: { type: Boolean, default: false },
  },
  emits: ['longpress'],
  setup(props) {
    const groupStore = useGroupStore()
    const loading = ref(true)
    const title = ref('名片')
    const avatar = ref('')
    const subtitle = ref('')
    const previewOpen = ref(false)

    const cardMsgTyped = computed(() => props.cardMsg as ICardMsg)
    const cardType = computed(() => Number(props.cardMsg?.cardType || 0))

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

    const expired = computed(() => {
      const exp = Number(props.cardMsg?.expireAt || 0)
      if (exp <= 0) return false
      return Math.floor(Date.now() / 1000) >= exp
    })

    const load = async () => {
      loading.value = true
      title.value = typeLabel.value
      avatar.value = ''
      subtitle.value = ''
      const id = String(props.cardMsg?.id || '')
      const ct = cardType.value

      if (ct === 1 && id) {
        const user = userService.get(id)
        title.value = user?.nickname || typeLabel.value
        avatar.value = user?.fileName || ''
        subtitle.value = '个人名片'
        loading.value = false
        return
      }
      if (ct === 2 && id) {
        const conv = buildGroupConversationId(normalizeGroupId(id))
        const g = groupStore.getGroupById(conv)
        if (g?.title) {
          title.value = g.title
          avatar.value = g.avatar || ''
          subtitle.value = '群名片'
        } else {
          subtitle.value = '群名片'
        }
        loading.value = false
        return
      }
      if (ct === 3 && id) {
        const res = await getCircleDetailApi(id)
        if (res.code === 0 && res.result) {
          const d = res.result
          title.value = d.name || typeLabel.value
          avatar.value = d.avatar || ''
          subtitle.value = d.description || `${d.memberCount} 位成员`
        } else {
          subtitle.value = '点击查看'
        }
        loading.value = false
        return
      }
      loading.value = false
    }

    watch(
      () => [props.cardMsg?.id, props.cardMsg?.cardType],
      () => {
        void load()
      },
      { immediate: true },
    )

    const onOpen = () => {
      if (expired.value) {
        showToast('名片已过期', 2000, 'none')
        return
      }
      const id = String(props.cardMsg?.id || '')
      const token = String(props.cardMsg?.inviteToken || '').trim()
      if (!id && !token) {
        showToast('名片信息不完整', 2000, 'none')
        return
      }
      previewOpen.value = true
    }

    return {
      loading,
      title,
      avatar,
      subtitle,
      typeLabel,
      expired,
      previewOpen,
      cardMsgTyped,
      onOpen,
    }
  },
}
</script>

<style lang="less" scoped>
.card-bubble {
  width: 440rpx;
  max-width: 100%;
  opacity: 1;

  &.expired {
    opacity: 0.55;
  }
}

.row {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.thumb {
  width: 88rpx;
  height: 88rpx;
  border-radius: 12rpx;
  flex-shrink: 0;

  &.placeholder {
    background: rgba(0, 0, 0, 0.06);
  }
}

.meta {
  flex: 1;
  min-width: 0;
}

.title {
  font-size: 30rpx;
  font-weight: 600;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sub {
  margin-top: 8rpx;
  font-size: 24rpx;
  opacity: 0.75;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.divider {
  height: 1rpx;
  background: rgba(0, 0, 0, 0.06);
  margin: 20rpx 0 16rpx;
}

.foot {
  font-size: 22rpx;
  opacity: 0.65;
}
</style>