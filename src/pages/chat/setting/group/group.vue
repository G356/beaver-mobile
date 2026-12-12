<template>
  <BeaverLayout title="群聊设置" :show-back="true" :scrollable="true" @back="goBack">
    <view v-if="loading" class="center">加载中…</view>
    <view v-else-if="error" class="center">{{ error }}</view>
    <view v-else-if="view" class="page">
      <view class="card profile">
        <BeaverImage
          v-if="view.avatarFileName"
          :file-name="view.avatarFileName"
          mode="aspectFill"
          image-class="avatar"
        />
        <view v-else class="avatar placeholder" />
        <view class="meta">
          <text class="name">{{ view.nickname }}</text>
          <text class="sub">群ID: {{ groupId }} · {{ members.length }}人</text>
        </view>
      </view>
      <view class="card members">
        <text class="section-title">群成员</text>
        <view class="member-grid">
          <view v-for="m in displayMembers" :key="m.userId" class="member-cell">
            <view class="member-avatar-wrap">
              <BeaverImage
                v-if="m.fileName"
                :file-name="m.fileName"
                mode="aspectFill"
                image-class="member-avatar"
              />
              <view v-else class="member-avatar placeholder" />
              <view
                v-if="isAdmin && m.role !== 1 && m.userId !== selfUserId"
                class="remove-badge"
                @click.stop="confirmRemove(m.userId, m.nickname)"
              >
                ×
              </view>
            </view>
            <text class="member-name">{{ m.nickname || m.userId }}</text>
          </view>
          <view v-if="isAdmin" class="member-cell" @click="addMembers">
            <view class="add-btn">+</view>
            <text class="member-name">邀请</text>
          </view>
        </view>
      </view>
      <view class="card row action-link" @click="shareGroup">
        <text class="label">分享群聊</text>
        <text class="arrow">›</text>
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
      <view class="card action danger center-text" @click="showExitDialog = true">
        <text>{{ isGroupOwner ? '解散群聊' : '退出群聊' }}</text>
      </view>
    </view>
    <BeaverDialog
      v-if="showExitDialog"
      :model-value="true"
      :mask-closable="false"
      :title="isGroupOwner ? '解散群聊' : '退出群聊'"
      :content="isGroupOwner ? '确定解散该群聊吗？此操作不可撤销。' : '确定退出该群聊吗？'"
      confirm-text="确定"
      @cancel="showExitDialog = false"
      @confirm="onExitOrDisband"
    />
    <BeaverDialog
      v-if="showClearDialog"
      :model-value="true"
      :mask-closable="false"
      title="清空聊天记录"
      content="确定清空该群聊的聊天记录吗？"
      confirm-text="清空"
      @cancel="showClearDialog = false"
      @confirm="onClear"
    />
    <view v-if="saving" class="mask"><text>处理中…</text></view>
  </BeaverLayout>
</template>

<script lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import BeaverDialog from '@/component/ui/dialog/index.vue'
import { conversationBusiness } from '@/core/business/chat/conversation'
import {
  userConversationBusiness,
  type IChatSettingView,
} from '@/core/business/chat/userConversation'
import { showToast } from '@/component/ui/toast/index'
import { useGroupMemberStore } from '@/pinia/group/groupMember'
import { useUserStore } from '@/pinia/user/user'
import {
  addGroupMemberApi,
  deleteGroupApi,
  getGroupInfoApi,
  quitGroupApi,
  removeGroupMemberApi,
} from '@/api/group'
import { openGroupShare } from '@/utils/invite/shareNavigation'
import { resolveGroupId } from '@/core/business/group/group'
import type { IGroupMember } from '@/types/ajax/group'
import { groupService } from '@/core/database/services/group/group'

export default {
  name: 'GroupChatSettingPage',
  components: { BeaverLayout, BeaverImage, BeaverDialog },
  setup() {
    const groupMemberStore = useGroupMemberStore()
    const userStore = useUserStore()
    const conversationId = ref('')
    const loading = ref(true)
    const saving = ref(false)
    const error = ref('')
    const view = ref<IChatSettingView | null>(null)
    const members = ref<IGroupMember[]>([])
    const showExitDialog = ref(false)
    const showClearDialog = ref(false)

    const groupId = computed(() => resolveGroupId(conversationId.value))
    const selfUserId = computed(() => userStore.userInfo?.userId || '')

    const selfMember = computed(() =>
      members.value.find(m => m.userId === selfUserId.value),
    )
    const isGroupOwner = computed(() => selfMember.value?.role === 1)
    const isAdmin = computed(
      () => selfMember.value?.role === 1 || selfMember.value?.role === 2,
    )

    const displayMembers = computed(() => {
      const max = isAdmin.value ? 19 : 20
      return members.value.slice(0, max)
    })

    const load = async () => {
      loading.value = true
      error.value = ''
      const v = userConversationBusiness.getSettingView(conversationId.value)
      if (!v) {
        error.value = '会话不存在'
        view.value = null
        loading.value = false
        return
      }
      view.value = v
      await groupMemberStore.fetchGroupMembers(conversationId.value)
      members.value = groupMemberStore.getMembersByGroupId(conversationId.value)
      loading.value = false
    }

    onLoad((q) => {
      conversationId.value = String(q?.id || '')
      void load()
    })

    const goBack = () => uni.navigateBack()

    const refreshMembers = async () => {
      await groupMemberStore.fetchGroupMembers(conversationId.value)
      members.value = groupMemberStore.getMembersByGroupId(conversationId.value)
    }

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

    const onExitOrDisband = async () => {
      if (saving.value) return
      saving.value = true
      showExitDialog.value = false
      const gid = groupId.value
      try {
        if (isGroupOwner.value) {
          const res = await deleteGroupApi({ groupId: gid })
          if (res.code !== 0) throw new Error(res.msg || '解散失败')
        } else {
          const res = await quitGroupApi({ groupId: gid })
          if (res.code !== 0) throw new Error(res.msg || '退出失败')
        }
        groupService.removeById(gid)
        await conversationBusiness.deleteChat(conversationId.value)
        showToast(isGroupOwner.value ? '已解散群聊' : '已退出群聊', 2000, 'success')
        uni.navigateBack({ delta: 2 })
      } catch (e) {
        showToast(e instanceof Error ? e.message : '操作失败', 2000, 'none')
        saving.value = false
      }
    }

    const addMembers = () => {
      const disabled = JSON.stringify(members.value.map(m => m.userId))
      uni.navigateTo({
        url: `/pages/common/selectFriend/selectFriend?title=${encodeURIComponent('添加群成员')}&disabled=${encodeURIComponent(disabled)}`,
        events: {
          selected: async (list: { userId: string }[]) => {
            const userIds = list.map(x => x.userId).filter(Boolean)
            if (!userIds.length) return
            saving.value = true
            try {
              const res = await addGroupMemberApi({ groupId: groupId.value, userIds })
              if (res.code !== 0) throw new Error(res.msg || '添加失败')
              await refreshMembers()
              showToast('已添加', 2000, 'success')
            } catch (e) {
              showToast(e instanceof Error ? e.message : '添加失败', 2000, 'none')
            } finally {
              saving.value = false
            }
          },
        },
      })
    }

    const shareGroup = async () => {
      const gid = groupId.value
      try {
        const res = await getGroupInfoApi({ groupId: gid })
        if (res.code !== 0 || !res.result) {
          showToast(res.msg || '获取邀请链接失败', 2000, 'none')
          return
        }
        const inviteUrl = String(res.result.inviteUrl || '').trim()
        if (!inviteUrl) {
          showToast('暂无可用邀请链接', 2000, 'none')
          return
        }
        openGroupShare({
          groupId: gid,
          groupName: view.value?.nickname || res.result.title || '群聊',
          inviteUrl,
          avatar: view.value?.avatarFileName,
        })
      } catch {
        showToast('获取邀请链接失败', 2000, 'none')
      }
    }

    const confirmRemove = (userId: string, nickname?: string) => {
      uni.showModal({
        title: '移除成员',
        content: `确定要将 ${nickname || userId} 移出群聊吗？`,
        success: async (r) => {
          if (!r.confirm) return
          saving.value = true
          try {
            const res = await removeGroupMemberApi({
              groupId: groupId.value,
              memberIds: [userId],
            })
            if (res.code !== 0) throw new Error(res.msg || '移除失败')
            await refreshMembers()
            showToast('已移除', 2000, 'success')
          } catch (e) {
            showToast(e instanceof Error ? e.message : '移除失败', 2000, 'none')
          } finally {
            saving.value = false
          }
        },
      })
    }

    return {
      loading,
      saving,
      error,
      view,
      members,
      displayMembers,
      groupId,
      selfUserId,
      isAdmin,
      isGroupOwner,
      showExitDialog,
      showClearDialog,
      goBack,
      onTogglePin,
      onToggleMute,
      onClear,
      onExitOrDisband,
      addMembers,
      confirmRemove,
      shareGroup,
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

  &.placeholder {
    background: #f1f2f6;
  }
}

.meta {
  margin-left: 24rpx;
  flex: 1;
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

.members {
  padding: 32rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #2d3436;
  margin-bottom: 24rpx;
}

.member-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.member-cell {
  width: calc(20% - 13rpx);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.member-avatar-wrap {
  position: relative;
  width: 88rpx;
  height: 88rpx;
}

.member-avatar {
  width: 88rpx;
  height: 88rpx;
  border-radius: 16rpx;

  &.placeholder {
    background: #f1f2f6;
  }
}

.remove-badge {
  position: absolute;
  top: -8rpx;
  right: -8rpx;
  width: 32rpx;
  height: 32rpx;
  line-height: 28rpx;
  text-align: center;
  border-radius: 50%;
  background: #ff5252;
  color: #fff;
  font-size: 22rpx;
}

.add-btn {
  width: 88rpx;
  height: 88rpx;
  border-radius: 16rpx;
  border: 2rpx solid #ebeef5;
  background: #f9fafb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  color: #b2bec3;
}

.member-name {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #636e72;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 32rpx;

  &.action-link {
    .arrow {
      color: #cbd2da;
      font-size: 36rpx;
    }
  }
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

  &.center-text {
    text-align: center;
  }
}

.mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
</style>