<template>
  <BeaverLayout :title="title" :show-back="true" @back="goBack">
    <view class="search-wrap">
      <input v-model="query" class="search" placeholder="搜索会话" />
    </view>
    <scroll-view scroll-y class="scroll">
      <view
        v-for="chat in filtered"
        :key="chat.conversationId"
        class="row"
        :class="{ on: selectedId === chat.conversationId }"
        @click="selectedId = chat.conversationId"
      >
        <BeaverImage :file-name="chat.fileName" mode="aspectFill" image-class="avatar" />
        <text class="name">{{ chat.nickname }}</text>
      </view>
      <view v-if="!filtered.length" class="empty">暂无会话</view>
    </scroll-view>
    <view class="footer">
      <view class="confirm" :class="{ disabled: !canConfirm }" @click="onConfirm">
        {{ sending ? '发送中…' : '确定' }}
      </view>
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { computed, ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import { useConversationStore } from '@/pinia/conversation/conversation'
import { messageManager } from '@/core/message'
import { MessageType } from '@/types/store/message'
import type { ICardMsg } from '@/types/ajax/chat'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'SelectConversationPage',
  components: { BeaverLayout, BeaverImage },
  setup() {
    const title = ref('选择会话')
    const query = ref('')
    const selectedId = ref<string | null>(null)
    const sending = ref(false)
    const payload = ref<Record<string, unknown> | null>(null)
    const conversationStore = useConversationStore()

    onLoad((q) => {
      if (q?.title) title.value = decodeURIComponent(String(q.title))
      const raw = q?.payload as string
      if (raw) {
        try {
          payload.value = JSON.parse(decodeURIComponent(raw)) as Record<string, unknown>
        } catch {
          payload.value = null
        }
      }
    })

    onMounted(() => {
      conversationStore.loadFromLocal()
    })

    const list = computed(() => conversationStore.getRecentChatList())

    const filtered = computed(() => {
      const kw = query.value.trim().toLowerCase()
      if (!kw) return list.value
      return list.value.filter(c => c.nickname.toLowerCase().includes(kw))
    })

    const isSendMode = computed(() => payload.value != null)
    const canConfirm = computed(() => !!selectedId.value && !sending.value)

    const buildCardMsg = (): ICardMsg => {
      const p = payload.value || {}
      const mode = String(p.mode || 'card')
      if (mode === 'card' || mode === 'circleCard') {
        const cardType = Number(p.cardType ?? (mode === 'circleCard' ? 3 : 0))
        const id = String(p.id || p.circleId || '')
        const inviteToken = String(p.inviteToken || '').trim()
        if (!id && !inviteToken) throw new Error('名片信息不完整')
        return { cardType, id, expireAt: Number(p.expireAt) || 0, inviteToken }
      }
      throw new Error('不支持的分享类型')
    }

    const onConfirm = async () => {
      if (!selectedId.value || sending.value) return
      if (!isSendMode.value) {
        const channel = (uni as any).getOpenerEventChannel?.()
        const hit = list.value.find(c => c.conversationId === selectedId.value)
        channel?.emit('selected', hit)
        uni.navigateBack()
        return
      }
      sending.value = true
      try {
        const mode = String(payload.value?.mode || 'card')
        if (mode === 'text') {
          const content = String(payload.value?.content || '')
          await messageManager.getInstance().sendMessage(
            selectedId.value,
            content,
            MessageType.TEXT,
          )
        } else {
          const cardMsg = buildCardMsg()
          await messageManager.getInstance().sendMessage(
            selectedId.value,
            cardMsg,
            MessageType.CARD,
          )
        }
        showToast('已发送', 2000, 'success')
        uni.navigateBack()
      } catch (e) {
        showToast(e instanceof Error ? e.message : '发送失败', 2000, 'none')
      } finally {
        sending.value = false
      }
    }

    return {
      title,
      query,
      filtered,
      selectedId,
      sending,
      canConfirm,
      onConfirm,
      goBack: () => uni.navigateBack(),
    }
  },
}
</script>

<style lang="less" scoped>
.search-wrap {
  padding: 16rpx 24rpx;
}

.search {
  background: #f1f2f6;
  border-radius: 16rpx;
  padding: 16rpx 24rpx;
  font-size: 28rpx;
}

.scroll {
  height: calc(100vh - 320rpx);
}

.row {
  display: flex;
  align-items: center;
  padding: 24rpx 32rpx;
  border-bottom: 1rpx solid #f1f2f6;

  &.on {
    background: #fff8f4;
  }
}

.avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 16rpx;
  margin-right: 24rpx;
}

.name {
  font-size: 30rpx;
  color: #2d3436;
}

.empty {
  padding: 80rpx;
  text-align: center;
  color: #b2bec3;
}

.footer {
  padding: 24rpx 32rpx 48rpx;
}

.confirm {
  line-height: 88rpx;
  text-align: center;
  background: #ff7d45;
  color: #fff;
  border-radius: 44rpx;
  font-size: 30rpx;

  &.disabled {
    opacity: 0.45;
  }
}
</style>