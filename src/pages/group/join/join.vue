<template>
  <BeaverLayout title="加入群聊" :show-back="true" @back="goBack">
    <view class="join-group-page">
      <view v-if="loading" class="state-tip">加载中...</view>
      <view v-else-if="error" class="state-tip error">{{ error }}</view>
      <view v-else class="content">
        <view class="group-avatar">
          <BeaverImage :fileName="avatar" mode="aspectFill" />
        </view>
        <text class="group-title">{{ title }}</text>
        <text class="group-desc">{{ desc }}</text>
        <view class="join-btn" :class="{ disabled: joining }" @click="handleJoin">
          <text>{{ joining ? '加入中...' : '加入群聊' }}</text>
        </view>
      </view>
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import BeaverLayout from '@/component/ui/layout/layout.vue';
import BeaverImage from '@/component/ui/image/image.vue';
import { getGroupInfoApi, joinGroupApi, resolveGroupInviteApi } from '@/api/group';
import { useGroupStore } from '@/pinia/group/group';
import { useAppStore } from '@/pinia/app/app';
import {
  buildGroupConversationId,
  normalizeGroupId,
  resolveConversationId,
} from '@/core/business/group/group';
import { showToast } from '@/component/ui/toast/index';

export default {
  name: 'JoinGroup',
  components: {
    BeaverLayout,
    BeaverImage,
  },
  setup() {
    const groupStore = useGroupStore();
    const appStore = useAppStore();

    const loading = ref(true);
    const joining = ref(false);
    const error = ref('');
    const title = ref('');
    const avatar = ref('');
    const desc = ref('');
    const apiGroupId = ref('');
    const inviteCode = ref('');

    const goChat = () => {
      const conversationId = resolveConversationId(apiGroupId.value);
      uni.redirectTo({
        url: `/pages/chat/detail/detail?id=${conversationId}`,
      });
    };

    const applyPreview = (data: {
      title: string;
      avatar: string;
      notice: string;
      memberCount: number;
      groupId: string;
    }) => {
      apiGroupId.value = normalizeGroupId(data.groupId);
      title.value = data.title;
      avatar.value = data.avatar;
      desc.value = data.notice || `${data.memberCount} 位成员`;
      loading.value = false;
    };

    const bootstrap = async (groupIdParam: string, codeParam: string) => {
      loading.value = true;
      error.value = '';
      apiGroupId.value = normalizeGroupId(groupIdParam);
      inviteCode.value = codeParam.trim();

      const conversationId = apiGroupId.value
        ? buildGroupConversationId(apiGroupId.value)
        : '';
      if (conversationId && groupStore.getGroupById(conversationId)) {
        goChat();
        return;
      }

      if (!apiGroupId.value && inviteCode.value) {
        const res = await resolveGroupInviteApi({ code: inviteCode.value });
        if (res.code !== 0 || !res.result) {
          error.value = res.msg || '邀请无效或已失效';
          loading.value = false;
          return;
        }
        if (res.result.alreadyJoined) {
          apiGroupId.value = normalizeGroupId(res.result.groupId);
          goChat();
          return;
        }
        if (!res.result.valid) {
          error.value = res.msg || '邀请无效或已失效';
          loading.value = false;
          return;
        }
        applyPreview({
          title: res.result.title,
          avatar: res.result.avatar,
          notice: res.result.notice,
          memberCount: res.result.memberCount,
          groupId: res.result.groupId,
        });
        return;
      }

      if (!apiGroupId.value) {
        error.value = '群信息不完整';
        loading.value = false;
        return;
      }

      const infoRes = await getGroupInfoApi({ groupId: apiGroupId.value });
      if (infoRes.code !== 0 || !infoRes.result) {
        error.value = infoRes.msg || '获取群信息失败';
        loading.value = false;
        return;
      }
      applyPreview({
        title: infoRes.result.title,
        avatar: infoRes.result.fileName,
        notice: '',
        memberCount: infoRes.result.memberCount,
        groupId: apiGroupId.value,
      });
    };

    const handleJoin = async () => {
      if (joining.value || !apiGroupId.value) {
        return;
      }
      joining.value = true;
      const res = await joinGroupApi({
        groupId: apiGroupId.value,
        inviteCode: inviteCode.value || undefined,
      });
      joining.value = false;
      if (res.code !== 0) {
        showToast(res.msg || '加入失败');
        return;
      }
      if (res.result?.status === 0) {
        showToast('已提交入群申请，请等待管理员审核');
        return;
      }
      await appStore.refreshData();
      showToast('加入成功');
      goChat();
    };

    const goBack = () => {
      uni.navigateBack();
    };

    onLoad((options: Record<string, string | undefined>) => {
      void bootstrap(String(options?.groupId || ''), String(options?.inviteCode || ''));
    });

    return {
      loading,
      joining,
      error,
      title,
      avatar,
      desc,
      handleJoin,
      goBack,
    };
  },
};
</script>

<style lang="less" scoped>
.join-group-page {
  padding: 48rpx 32rpx;

  .state-tip {
    text-align: center;
    color: #636e72;
    font-size: 28rpx;
    margin-top: 120rpx;

    &.error {
      color: #e17055;
    }
  }

  .content {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .group-avatar {
    width: 160rpx;
    height: 160rpx;
    border-radius: 24rpx;
    overflow: hidden;
    margin-bottom: 32rpx;
  }

  .group-title {
    font-size: 36rpx;
    font-weight: 600;
    color: #2d3436;
    margin-bottom: 12rpx;
  }

  .group-desc {
    font-size: 26rpx;
    color: #636e72;
    margin-bottom: 64rpx;
  }

  .join-btn {
    width: 100%;
    background: #ff7d45;
    color: #fff;
    text-align: center;
    padding: 28rpx 0;
    border-radius: 16rpx;
    font-size: 30rpx;

    &.disabled {
      opacity: 0.6;
    }
  }
}
</style>