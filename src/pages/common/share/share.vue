<template>
  <BeaverLayout :title="pageTitle" :show-back="true" @back="goBack">
    <view class="tabs">
      <view class="tab" :class="{ on: tab === 'card' }" @click="tab = 'card'">{{ cardTabLabel }}</view>
      <view class="tab" :class="{ on: tab === 'link' }" @click="tab = 'link'">链接</view>
      <view class="tab" :class="{ on: tab === 'qr' }" @click="tab = 'qr'">{{ qrTabLabel }}</view>
    </view>
  <view v-if="tab === 'card'" class="panel">
      <text class="hint">{{ cardHint }}</text>
      <view class="card-preview">
        <BeaverImage v-if="avatar" :file-name="avatar" mode="aspectFill" image-class="cover" />
        <text class="entity-name">{{ name }}</text>
      </view>
      <view class="btn primary" @click="shareCard">分享到会话</view>
    </view>
    <view v-else-if="tab === 'link'" class="panel">
      <text class="link-text">{{ inviteUrl }}</text>
      <view class="btn" @click="copyLink">复制链接</view>
      <view class="btn primary" @click="shareLink">分享到会话</view>
    </view>
    <view v-else class="panel center">
      <uv-qrcode :value="inviteUrl" size="400rpx" />
      <text class="hint sub">{{ cardHint }}</text>
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import { parseInviteCode } from '@/utils/invite/invite'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'EntitySharePage',
  components: { BeaverLayout, BeaverImage },
  setup() {
    const cardType = ref(2)
    const id = ref('')
    const name = ref('')
    const inviteUrl = ref('')
    const avatar = ref('')
    const tab = ref<'card' | 'link' | 'qr'>('card')

    onLoad((q) => {
      cardType.value = Number(q?.cardType || 2)
      id.value = decodeURIComponent(String(q?.id || ''))
      name.value = decodeURIComponent(String(q?.name || ''))
      inviteUrl.value = decodeURIComponent(String(q?.inviteUrl || ''))
      if (q?.avatar) avatar.value = decodeURIComponent(String(q.avatar))
    })

    const isGroup = computed(() => cardType.value === 2)
    const isCircle = computed(() => cardType.value === 3)

    const pageTitle = computed(() => {
      if (isGroup.value) return '分享群聊'
      if (isCircle.value) return '分享圈子'
      return '分享'
    })

    const cardTabLabel = computed(() => {
      if (isGroup.value) return '群名片'
      if (isCircle.value) return '圈子名片'
      return '名片'
    })

    const qrTabLabel = computed(() => {
      if (isGroup.value) return '群二维码'
      if (isCircle.value) return '圈子二维码'
      return '二维码'
    })

    const cardHint = computed(() => {
      if (isGroup.value) return '分享后对方可一键加入群聊'
      if (isCircle.value) return '分享后对方可一键加入圈子'
      return '分享给好友'
    })

    const goSelect = (payload: Record<string, unknown>) => {
      uni.navigateTo({
        url: `/pages/chat/share/share?title=${encodeURIComponent('选择会话')}&payload=${encodeURIComponent(JSON.stringify(payload))}`,
      })
    }

    const shareCard = () => {
      const code = parseInviteCode(inviteUrl.value) || ''
      goSelect({
        mode: isCircle.value ? 'circleCard' : 'card',
        cardType: cardType.value,
        id: id.value,
        inviteToken: code,
        expireAt: 0,
      })
    }

    const shareLink = () => {
      goSelect({ mode: 'text', content: inviteUrl.value })
    }

    const copyLink = () => {
      uni.setClipboardData({
        data: inviteUrl.value,
        success: () => showToast('邀请链接已复制', 2000, 'success'),
      })
    }

    return {
      tab,
      name,
      inviteUrl,
      avatar,
      pageTitle,
      cardTabLabel,
      qrTabLabel,
      cardHint,
      shareCard,
      shareLink,
      copyLink,
      goBack: () => uni.navigateBack(),
    }
  },
}
</script>

<style lang="less" scoped>
.tabs {
  display: flex;
  margin: 16rpx 24rpx;
  background: #f1f2f6;
  border-radius: 16rpx;
  padding: 6rpx;
}

.tab {
  flex: 1;
  text-align: center;
  padding: 16rpx 0;
  font-size: 26rpx;
  color: #636e72;
  border-radius: 12rpx;

  &.on {
    background: #fff;
    color: #ff7d45;
    font-weight: 600;
  }
}

.panel {
  padding: 32rpx 24rpx;
}

.center {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hint {
  font-size: 26rpx;
  color: #636e72;
  margin-bottom: 24rpx;

  &.sub {
    margin-top: 24rpx;
  }
}

.card-preview {
  background: #fff;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 32rpx;
  text-align: center;
}

.cover {
  width: 120rpx;
  height: 120rpx;
  border-radius: 24rpx;
  margin: 0 auto 16rpx;
}

.entity-name {
  font-size: 32rpx;
  font-weight: 600;
}

.link-text {
  display: block;
  word-break: break-all;
  font-size: 26rpx;
  color: #2d3436;
  margin-bottom: 24rpx;
}

.btn {
  margin-top: 16rpx;
  line-height: 88rpx;
  text-align: center;
  border-radius: 44rpx;
  background: #f1f2f6;
  color: #2d3436;

  &.primary {
    background: #ff7d45;
    color: #fff;
  }
}
</style>