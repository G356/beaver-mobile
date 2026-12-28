<template>
  <BeaverLayout title="圈子详情" :show-back="true" @back="goBack">
    <scroll-view v-if="detail" scroll-y class="scroll">
      <view class="hero">
        <BeaverImage
          v-if="detail.avatar"
          :file-name="detail.avatar"
          mode="aspectFill"
          image-class="avatar"
        />
        <view v-else class="avatar ph" />
        <text class="name">{{ detail.name }}</text>
        <text class="sub">{{ detail.memberCount }} 成员 · {{ detail.postCount }} 帖</text>
        <text v-if="detail.description" class="desc">{{ detail.description }}</text>
      </view>

      <view v-if="detail.inviteUrl" class="card row" @click="shareCircle">
        <text>分享圈子</text>
        <text class="hint">名片 / 链接 / 二维码</text>
      </view>

      <view v-if="canManage" class="card row" @click="addMembers">
        <text>添加成员</text>
        <text class="hint">邀请好友</text>
      </view>

      <view class="card">
        <text class="section">成员</text>
        <view v-for="m in members" :key="m.userId" class="member">
          <BeaverImage
            v-if="memberAvatar(m)"
            :file-name="memberAvatar(m)"
            mode="aspectFill"
            image-class="m-avatar"
          />
          <view v-else class="m-avatar ph" />
          <text class="m-name">{{ m.userName }}</text>
          <text v-if="canManage && m.role !== 1 && m.userId !== detail.creatorId" class="remove" @click.stop="removeMember(m.userId)">移除</text>
        </view>
      </view>

      <view class="danger" @click="confirmLeave">
        <text>{{ isOwner ? '解散圈子' : '退出圈子' }}</text>
      </view>
    </scroll-view>
    <view v-else-if="error" class="center">{{ error }}</view>
    <view v-else class="center">加载中...</view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import {
  deleteCircleApi,
  getCircleDetailApi,
  getCircleMembersApi,
  inviteCircleMembersApi,
  quitCircleApi,
  removeCircleMembersApi,
} from '@/api/circle'
import type { ICircleMemberItem, IGetCircleDetailRes } from '@/types/api/circle'
import { showToast } from '@/component/ui/toast/index'
import { openCircleShare } from '@/utils/invite/shareNavigation'
import { useFriendStore } from '@/pinia/friend/friend'

export default {
  name: 'CircleSetting',
  components: { BeaverLayout, BeaverImage },
  setup() {
    const circleId = ref('')
    const detail = ref<IGetCircleDetailRes | null>(null)
    const members = ref<ICircleMemberItem[]>([])
    const error = ref('')
    const friendStore = useFriendStore()

    const memberAvatar = (m: ICircleMemberItem) =>
      m.avatar || friendStore.getFriendByUserId(m.userId)?.fileName || ''

    const isOwner = computed(() => detail.value?.role === 1)
    const canManage = computed(() => {
      const r = detail.value?.role ?? 0
      return r === 1 || r === 2
    })

    const load = async () => {
      error.value = ''
      const [dr, mr] = await Promise.all([
        getCircleDetailApi(circleId.value),
        getCircleMembersApi(circleId.value, 1, 200),
      ])
      if (dr.code !== 0 || !dr.result) {
        error.value = dr.msg || '加载失败'
        return
      }
      detail.value = dr.result
      if (mr.code === 0 && mr.result?.list) {
        members.value = mr.result.list
      }
    }

    onLoad((query) => {
      circleId.value = (query?.circleId as string) || ''
      void load()
    })

    const shareCircle = () => {
      const d = detail.value
      const url = d?.inviteUrl?.trim()
      if (!url || !d) {
        showToast('暂无邀请链接')
        return
      }
      openCircleShare({
        circleId: circleId.value,
        circleName: d.name || '圈子',
        inviteUrl: url,
        avatar: d.avatar,
      })
    }

    const removeMember = async (userId: string) => {
      const res = await removeCircleMembersApi(circleId.value, [userId])
      if (res.code === 0) {
        showToast('已移除')
        void load()
      }
    }

    const addMembers = () => {
      const disabled = JSON.stringify(members.value.map(m => m.userId))
      uni.navigateTo({
        url: `/pages/common/selectFriend/selectFriend?title=${encodeURIComponent('添加圈子成员')}&disabled=${encodeURIComponent(disabled)}`,
        events: {
          selected: async (list: { userId: string }[]) => {
            const userIds = list.map(x => x.userId).filter(Boolean)
            if (!userIds.length) return
            const res = await inviteCircleMembersApi(circleId.value, userIds)
            if (res.code === 0) {
              showToast('已邀请')
              void load()
            }
          },
        },
      })
    }

    const confirmLeave = () => {
      const title = isOwner.value ? '解散圈子' : '退出圈子'
      uni.showModal({
        title,
        content: isOwner.value ? '解散后不可恢复' : '确定退出该圈子？',
        success: async (r) => {
          if (!r.confirm) return
          const res = isOwner.value
            ? await deleteCircleApi(circleId.value)
            : await quitCircleApi(circleId.value)
          if (res.code === 0) {
            showToast('已完成')
            uni.navigateBack({ delta: 2 })
          }
        },
      })
    }

    return {
      detail,
      members,
      error,
      isOwner,
      canManage,
      memberAvatar,
      shareCircle,
      removeMember,
      addMembers,
      confirmLeave,
      goBack: () => uni.navigateBack(),
    }
  },
}
</script>

<style lang="less" scoped>
.scroll {
  height: calc(100vh - 88px);
}

.center {
  padding: 80rpx;
  text-align: center;
  color: #636e72;
}

.hero {
  align-items: center;
  padding: 40rpx 32rpx;
  background: #fff;
  display: flex;
  flex-direction: column;

  .avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 24rpx;
    margin-bottom: 16rpx;

    &.ph {
      background: #eee;
    }
  }

  .name {
    font-size: 34rpx;
    font-weight: 600;
  }

  .sub {
    font-size: 24rpx;
    color: #636e72;
    margin-top: 8rpx;
  }

  .desc {
    margin-top: 16rpx;
    font-size: 26rpx;
    color: #2d3436;
    text-align: center;
  }
}

.card {
  margin: 24rpx;
  padding: 24rpx;
  background: #fff;
  border-radius: 16rpx;

  &.row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 28rpx;

    .hint {
      font-size: 24rpx;
      color: #636e72;
    }
  }

  .section {
    font-weight: 600;
    display: block;
    margin-bottom: 16rpx;
  }

  .member {
    display: flex;
    align-items: center;
    padding: 16rpx 0;
    border-bottom: 1rpx solid #f0f0f0;

    .m-avatar {
      width: 64rpx;
      height: 64rpx;
      border-radius: 50%;
      margin-right: 16rpx;

      &.ph {
        background: #eee;
      }
    }

    .m-name {
      flex: 1;
      font-size: 28rpx;
    }

    .remove {
      color: #e17055;
      font-size: 26rpx;
    }
  }
}

.danger {
  margin: 32rpx 24rpx 80rpx;
  text-align: center;
  padding: 28rpx;
  background: #fff;
  border-radius: 16rpx;
  color: #d63031;
  font-size: 30rpx;
}
</style>