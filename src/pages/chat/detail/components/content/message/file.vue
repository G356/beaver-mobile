<template>
  <view class="bubble file-bubble" @longpress="$emit('longpress', $event)" @click="openFile">
    <view class="file-row">
      <view class="file-meta">
        <text class="file-name">{{ displayName }}</text>
        <text v-if="sizeLabel" class="file-size">{{ sizeLabel }}</text>
      </view>
      <text class="file-icon">📄</text>
    </view>
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'
import { previewOnlineFileApi } from '@/api/file'

export default {
  name: 'ChatMessageFile',
  props: {
    fileName: { type: String, default: '' },
    fileUrl: { type: String, default: '' },
    size: { type: Number, default: 0 },
    isSelf: { type: Boolean, default: false },
  },
  emits: ['longpress'],
  setup(props) {
    const displayName = computed(() => props.fileName || '未命名文件')

    const sizeLabel = computed(() => {
      const s = Number(props.size) || 0
      if (!s) return ''
      if (s < 1024) return `${s} B`
      if (s < 1024 * 1024) return `${(s / 1024).toFixed(1)} KB`
      return `${(s / 1024 / 1024).toFixed(1)} MB`
    })

    const resolveUrl = () => {
      if (props.fileUrl?.startsWith('http')) return props.fileUrl
      if (props.fileName) return previewOnlineFileApi(props.fileName)
      return ''
    }

    const openFile = () => {
      const url = resolveUrl()
      if (!url) {
        uni.showToast({ title: '无法打开文件', icon: 'none' })
        return
      }
      // #ifdef H5
      if (typeof globalThis !== 'undefined' && 'open' in globalThis) {
        ;(globalThis as Window).open(url, '_blank')
      }
      // #endif
      // #ifndef H5
      uni.downloadFile({
        url,
        success: (res) => {
          if (res.statusCode === 200) {
            uni.openDocument({ filePath: res.tempFilePath, showMenu: true })
          }
        },
        fail: () => uni.showToast({ title: '下载失败', icon: 'none' }),
      })
      // #endif
    }

    return { displayName, sizeLabel, openFile }
  },
}
</script>

<style lang="less" scoped>
.file-bubble {
  max-width: 100%;
}

.file-row {
  display: flex;
  align-items: center;
  max-width: 480rpx;
}

.file-meta {
  flex: 1;
  min-width: 0;
  margin-right: 16rpx;
}

.file-name {
  display: block;
  font-size: 28rpx;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  opacity: 0.7;
}

.file-icon {
  font-size: 48rpx;
  line-height: 1;
}
</style>