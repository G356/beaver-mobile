<template>
  <view class="package-grid">
    <view
      v-for="(emoji, index) in emojis"
      :key="index"
      class="package-cell"
      @tap="addEmoji(emoji)"
      @longpress="openDetail(emoji)"
    >
      <image class="package-icon" :src="getImageUrl(emoji.fileName)" mode="aspectFit" />
    </view>
  </view>
</template>

<script lang="ts">
import { previewOnlineFileApi } from '@/api/file'
import { usePageChatStore } from '@/pinia/page/pageChat/pageChat'
import { MessageType } from '@/types/store/message'

export default {
  name: 'packageEmojiList',
  props: {
    emojis: {
      type: Array,
      default: () => [],
    },
  },
  setup() {
    const pageChatStore = usePageChatStore()

    const getImageUrl = (fileName: string) => {
      if (!fileName) return ''
      if (fileName.startsWith('http://') || fileName.startsWith('https://')) {
        return fileName
      }
      return previewOnlineFileApi(fileName)
    }

    const openDetail = (emoji: Record<string, unknown>) => {
      const id = emoji.emojiId || emoji.emoji_id || emoji.id || ''
      const file = emoji.fileName || emoji.file_id || ''
      const title = emoji.title || '表情'
      const pkg = emoji.packageId || emoji.package_id || ''
      uni.navigateTo({
        url: `/pages/emoji/detail/detail?emojiId=${encodeURIComponent(String(id))}&fileName=${encodeURIComponent(String(file))}&title=${encodeURIComponent(String(title))}&packageId=${encodeURIComponent(String(pkg))}`,
      })
    }

    const addEmoji = (emoji: Record<string, unknown>) => {
      const emojiData = {
        fileName: emoji.fileName || emoji.file_id,
        emojiId: emoji.emojiId || emoji.emoji_id || emoji.id,
        packageId: emoji.packageId || emoji.package_id,
      }
      pageChatStore.sendMessage(emojiData, MessageType.EMOJI)
    }

    return {
      getImageUrl,
      addEmoji,
      openDetail,
    }
  },
}
</script>

<style lang="scss" scoped>
.package-grid {
  display: flex;
  flex-wrap: wrap;
  padding: 24rpx;
  box-sizing: border-box;
}

.package-cell {
  width: 25%;
  padding: 16rpx;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;

  &:active {
    opacity: 0.75;
  }
}

.package-icon {
  width: 100%;
  height: 140rpx;
}
</style>