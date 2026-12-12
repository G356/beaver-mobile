<template>
  <BeaverLayout :title="title" :show-back="true" @back="goBack">
    <template #right>
      <view class="done" :class="{ disabled: !selected.length }" @click="confirm">完成</view>
    </template>
    <scroll-view scroll-y class="scroll">
      <view
        v-for="contact in contacts"
        :key="contact.userId"
        class="row"
        :class="{ disabled: isDisabled(contact.userId) }"
        @click="toggle(contact)"
      >
        <BeaverImage :file-name="contact.fileName" mode="aspectFill" image-class="avatar" />
        <text class="name">{{ contact.nickname }}</text>
        <view class="check" :class="{ on: isSelected(contact.userId) }" />
      </view>
      <view v-if="!contacts.length" class="empty">暂无好友</view>
    </scroll-view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import { useFriendStore } from '@/pinia/friend/friend'
import type { IFriendInfo } from '@/types/ajax/friend'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'SelectFriend',
  components: { BeaverLayout, BeaverImage },
  setup() {
    const title = ref('选择好友')
    const disabledIds = ref<string[]>([])
    const selected = ref<IFriendInfo[]>([])
    const friendStore = useFriendStore()

    const contacts = computed(() => friendStore.humanFriendList)

    onLoad((query) => {
      if (query?.title) {
        title.value = decodeURIComponent(String(query.title))
      }
      const raw = query?.disabled as string
      if (raw) {
        try {
          disabledIds.value = JSON.parse(decodeURIComponent(raw)) as string[]
        } catch {
          disabledIds.value = String(raw).split(',').filter(Boolean)
        }
      }
    })

    onMounted(async () => {
      if (!friendStore.friendList.length) {
        await friendStore.refreshFromServer()
      }
    })

    const isDisabled = (userId: string) => disabledIds.value.includes(userId)
    const isSelected = (userId: string) => selected.value.some(s => s.userId === userId)

    const toggle = (contact: IFriendInfo) => {
      if (isDisabled(contact.userId)) return
      const idx = selected.value.findIndex(s => s.userId === contact.userId)
      if (idx >= 0) {
        selected.value.splice(idx, 1)
      } else {
        selected.value.push(contact)
      }
    }

    const confirm = () => {
      if (!selected.value.length) return
      const channel = (uni as any).getOpenerEventChannel?.()
      if (channel) {
        channel.emit(
          'selected',
          selected.value.map(s => ({ userId: s.userId, nickname: s.nickname, fileName: s.fileName })),
        )
      }
      uni.navigateBack()
    }

    return {
      title,
      contacts,
      selected,
      isDisabled,
      isSelected,
      toggle,
      confirm,
      goBack: () => uni.navigateBack(),
    }
  },
}
</script>

<style lang="less" scoped>
.done {
  padding: 0 24rpx;
  color: #0984e3;
  font-size: 28rpx;

  &.disabled {
    opacity: 0.35;
  }
}

.scroll {
  height: calc(100vh - 88px);
}

.row {
  display: flex;
  align-items: center;
  padding: 24rpx 32rpx;
  background: #fff;
  border-bottom: 1rpx solid #f0f0f0;

  &.disabled {
    opacity: 0.45;
  }

  .avatar {
    width: 72rpx;
    height: 72rpx;
    border-radius: 50%;
    margin-right: 20rpx;
  }

  .name {
    flex: 1;
    font-size: 30rpx;
  }

  .check {
    width: 36rpx;
    height: 36rpx;
    border: 2rpx solid #dfe6e9;
    border-radius: 50%;

    &.on {
      background: #0984e3;
      border-color: #0984e3;
    }
  }
}

.empty {
  padding: 80rpx;
  text-align: center;
  color: #636e72;
}
</style>