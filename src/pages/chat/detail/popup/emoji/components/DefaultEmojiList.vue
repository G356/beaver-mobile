<template>
  <view class="emoji-grid">
    <view
      v-for="(emoji, index) in emojis"
      :key="index"
      class="emoji-cell"
      @tap="addEmoji(emoji)"
    >
      <!-- #ifdef H5 -->
      <img class="emoji-icon" :src="iconUrl(emoji.icon)" alt="" />
      <!-- #endif -->
      <!-- #ifndef H5 -->
      <image class="emoji-icon" :src="emoji.icon" mode="aspectFit" />
      <!-- #endif -->
    </view>
  </view>
</template>

<script lang="ts">
import { usePageChatStore } from '@/pinia/page/pageChat/pageChat'
import { resolveEmojiAssetUrl } from '@/utils/emoji/emoji'

interface Emoji {
  icon: string
  name?: string
  [key: string]: unknown
}

export default {
  name: 'defaultEmojiList',
  props: {
    emojis: {
      type: Array as () => Emoji[],
      default: () => [],
    },
  },
  setup() {
    const pageChatStore = usePageChatStore()

    const iconUrl = (path: string) => resolveEmojiAssetUrl(path)

    const addEmoji = (emoji: Emoji) => {
      const emojiText = emoji.name || '[表情]'
      pageChatStore.manageInputText('add', emojiText)
    }

    return {
      iconUrl,
      addEmoji,
    }
  },
}
</script>

<style lang="scss" scoped>
.emoji-grid {
  display: flex;
  flex-wrap: wrap;
  padding: 24rpx;
  box-sizing: border-box;
  width: 100%;
}

.emoji-cell {
  width: calc(100% / 7);
  padding: 10rpx;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;

  &:active {
    opacity: 0.7;
  }
}

.emoji-icon {
  width: 64rpx;
  height: 64rpx;
  display: block;
  object-fit: contain;
}
</style>