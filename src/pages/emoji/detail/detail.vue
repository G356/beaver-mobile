<template>
  <view class="page">
    <view class="top-bar" @click="goBack">
      <text class="back">返回</text>
    </view>
    <view class="body">
      <image class="img" :src="imageUrl" mode="aspectFit" />
      <text class="title">{{ title }}</text>
      <view class="actions">
        <view class="action" @click="collect">
          <text>添加收藏</text>
        </view>
        <view class="action primary" @click="send">
          <text>发送</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { previewOnlineFileApi } from '@/api/file'
import { addEmojiApi } from '@/api/emoji'
import { usePageChatStore } from '@/pinia/page/pageChat/pageChat'
import { MessageType } from '@/types/store/message'
import { showToast } from '@/component/ui/toast/index'

export default {
  name: 'EmojiDetailPage',
  setup() {
    const fileName = ref('')
    const title = ref('表情')
    const emojiId = ref('')
    const packageId = ref('')
    const pageChatStore = usePageChatStore()

    const imageUrl = computed(() => {
      if (!fileName.value) return ''
      return fileName.value.startsWith('http')
        ? fileName.value
        : previewOnlineFileApi(fileName.value)
    })

    onLoad((query) => {
      emojiId.value = String(query?.emojiId || '')
      fileName.value = decodeURIComponent(String(query?.fileName || ''))
      title.value = decodeURIComponent(String(query?.title || '表情'))
      packageId.value = String(query?.packageId || '')
    })

    const goBack = () => uni.navigateBack()

    const collect = async () => {
      if (!fileName.value) {
        showToast('缺少表情文件', 2000, 'none')
        return
      }
      const res = await addEmojiApi({
        fileName: fileName.value,
        title: title.value,
        packageId: packageId.value ? Number(packageId.value) : undefined,
      })
      if (res.code === 0) {
        showToast('已添加到表情', 2000, 'success')
      } else {
        showToast(res.msg || '收藏失败', 2000, 'none')
      }
    }

    const send = async () => {
      if (!fileName.value) return
      const ok = await pageChatStore.sendMessage(
        {
          fileName: fileName.value,
          emojiId: emojiId.value,
          packageId: packageId.value,
        },
        MessageType.EMOJI,
      )
      if (ok) goBack()
    }

    return { imageUrl, title, goBack, collect, send }
  },
}
</script>

<style lang="less" scoped>
.page {
  min-height: 100vh;
  background: #000;
}

.top-bar {
  padding: calc(var(--status-bar-height, 44px) + 16rpx) 32rpx 16rpx;
}

.back {
  color: rgba(255, 255, 255, 0.85);
  font-size: 28rpx;
}

.body {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 48rpx;
}

.img {
  width: 500rpx;
  height: 500rpx;
}

.title {
  margin-top: 40rpx;
  font-size: 34rpx;
  color: #fff;
  font-weight: 600;
}

.actions {
  margin-top: 80rpx;
  display: flex;
  gap: 48rpx;
}

.action {
  padding: 20rpx 36rpx;
  border-radius: 40rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.35);
  color: rgba(255, 255, 255, 0.85);
  font-size: 26rpx;

  &.primary {
    background: #ff7d45;
    border-color: #ff7d45;
    color: #fff;
  }
}
</style>