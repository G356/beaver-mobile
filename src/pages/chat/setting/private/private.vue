<template>
  <BeaverLayout title="私聊设置" :show-back="true" :scrollable="true" @back="goBack">
    <view v-if="loading" class="center">加载中…</view>
    <view v-else-if="error" class="center">{{ error }}</view>
    <view v-else-if="view" class="page">
      <view class="card profile">
        <BeaverAvatar
          v-if="view.peerUserId"
          class="avatar"
          :user-id="view.peerUserId"
          :conversation-id="view.conversationId"
          mode="aspectFill"
        />
        <BeaverImage
          v-else-if="view.avatarFileName"
          :file-name="view.avatarFileName"
          mode="aspectFill"
          image-class="avatar"
        />
        <view v-else class="avatar placeholder" />
        <view class="meta">
          <text class="name">{{ view.nickname }}</text>
          <text class="sub">ID: {{ view.peerUserId || view.conversationId }}</text>
        </view>
      </view>
      <view class="card row">
        <text class="label">置顶聊天</text>
        <switch :checked="view.isTop" color="#FF7D45" @change="onTogglePin" />
      </view>
      <view class="card row">
        <text class="label">消息免打扰</text>
        <switch :checked="view.isMuted" color="#FF7D45" @change="onToggleMute" />
      </view>
      <view class="card action danger" @click="showClearDialog = true">
        <text>清空聊天记录</text>
      </view>
      <view class="card action danger" @click="showDeleteDialog = true">
        <text>删除会话</text>
      </view>
    </view>
    <BeaverDialog
      v-if="showDeleteDialog"
      :model-value="true"
      :mask-closable="false"
      title="删除会话"
      content="确定删除该会话吗？"
      confirm-text="删除"
      @cancel="showDeleteDialog = false"
      @confirm="onDelete"
    />
    <BeaverDialog
      v-if="showClearDialog"
      :model-value="true"
      :mask-closable="false"
      title="清空聊天记录"
      content="确定清空该会话的聊天记录吗？"
      confirm-text="清空"
      @cancel="showClearDialog = false"
      @confirm="onClear"
    />
    <view v-if="saving" class="mask">
      <text>处理中…</text>
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import { BeaverAvatar } from '@/component'
import { syncManager } from '@/core/datasync/manager'
import { useFriendStore } from '@/pinia/friend/friend'
import { useConversationStore } from '@/pinia/conversation/conversation'
import BeaverDialog from '@/component/ui/dialog/index.vue'
import { conversationBusiness } from '@/core/business/chat/conversation'
import {
  userConversationBusiness,
  type IChatSettingView,
} from '@/core/business/chat/userConversation'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'PrivateChatSettingPage',
  components: { BeaverLayout, BeaverImage, BeaverAvatar, BeaverDialog },
  setup() {
    const conversationId = ref('')
    const loading = ref(true)
    const saving = ref(false)
    const error = ref('')
    const view = ref<IChatSettingView | null>(null)
    const showDeleteDialog = ref(false)
    const showClearDialog = ref(false)

    const load = () => {
      loading.value = true
      error.value = ''
      const v = userConversationBusiness.getSettingView(conversationId.value)
      if (!v) {
        error.value = '会话不存在'
        view.value = null
      } else {
        view.value = v
      }
      loading.value = false
    }

    onLoad((q) => {
      conversationId.value = String(q?.id || '')
      void syncManager.autoSync({ isBackground: true }).then(() => {
        useFriendStore().loadFromLocal()
        useConversationStore().loadFromLocal()
        load()
      })
    })

    const goBack = () => uni.navigateBack()

    const onTogglePin = async () => {
      if (!view.value || saving.value) return
      const next = !view.value.isTop
      saving.value = true
      try {
        await userConversationBusiness.togglePin(conversationId.value, next)
        view.value = { ...view.value, isTop: next }
      } catch (e) {
        showToast(e instanceof Error ? e.message : '操作失败', 2000, 'none')
      } finally {
        saving.value = false
      }
    }

    const onToggleMute = async () => {
      if (!view.value || saving.value) return
      const next = !view.value.isMuted
      saving.value = true
      try {
        await userConversationBusiness.toggleMute(conversationId.value, next)
        view.value = { ...view.value, isMuted: next }
      } catch (e) {
        showToast(e instanceof Error ? e.message : '操作失败', 2000, 'none')
      } finally {
        saving.value = false
      }
    }

    const onClear = async () => {
      if (saving.value) return
      saving.value = true
      showClearDialog.value = false
      try {
        await conversationBusiness.clearHistory(conversationId.value)
        showToast('已清空聊天记录', 2000, 'success')
      } catch (e) {
        showToast(e instanceof Error ? e.message : '操作失败', 2000, 'none')
      } finally {
        saving.value = false
      }
    }

    const onDelete = async () => {
      if (saving.value) return
      saving.value = true
      showDeleteDialog.value = false
      try {
        await conversationBusiness.deleteChat(conversationId.value)
        showToast('已删除会话', 2000, 'success')
        uni.navigateBack({ delta: 2 })
      } catch (e) {
        showToast(e instanceof Error ? e.message : '操作失败', 2000, 'none')
        saving.value = false
      }
    }

    return {
      loading,
      saving,
      error,
      view,
      showDeleteDialog,
      showClearDialog,
      goBack,
      onTogglePin,
      onToggleMute,
      onClear,
      onDelete,
    }
  },
}
</script>

<style lang="less" scoped>
.center {
  padding: 80rpx;
  text-align: center;
  color: #636e72;
}

.page {
  padding: 16rpx 24rpx 48rpx;
}

.card {
  background: #fff;
  border-radius: 24rpx;
  margin-bottom: 24rpx;
}

.profile {
  display: flex;
  align-items: center;
  padding: 32rpx;
}

.avatar {
  width: 104rpx;
  height: 104rpx;
  border-radius: 24rpx;
  flex-shrink: 0;
  overflow: hidden;

  &.placeholder {
    background: #f1f2f6;
  }
}

:deep(.avatar .avatar-img),
:deep(.avatar image) {
  width: 104rpx;
  height: 104rpx;
  border-radius: 24rpx;
}

.meta {
  margin-left: 24rpx;
  flex: 1;
  min-width: 0;
}

.name {
  font-size: 32rpx;
  font-weight: 600;
  color: #2d3436;
}

.sub {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #636e72;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 32rpx;
}

.label {
  font-size: 30rpx;
  color: #2d3436;
}

.action {
  padding: 28rpx 32rpx;
  font-size: 30rpx;
  font-weight: 600;

  &.danger {
    color: #f44336;
  }
}

.mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
</style>