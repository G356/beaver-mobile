<template>
  <BeaverLayout title="发布帖子" :show-back="true" @back="goBack">
    <template #right>
      <view
        class="publish-btn"
        :class="{ disabled: !canPost }"
        @click="submit"
      >
        <view v-if="submitting" class="btn-spinner" />
        <text v-else class="publish-text">发布</text>
      </view>
    </template>
    <view class="form">
      <textarea
        v-model="content"
        class="editor"
        placeholder="分享此刻的想法..."
        placeholder-style="color: #B2BEC3"
        :maxlength="2000"
        :disabled="submitting"
        auto-height
      />
      <view class="counter">{{ content.length }}/2000</view>

      <view class="media-grid">
        <view
          v-for="(item, index) in mediaList"
          :key="item.key"
          class="media-cell"
        >
          <image
            v-if="item.localPath"
            :src="item.localPath"
            class="media-img"
            mode="aspectFill"
          />
          <BeaverImage
            v-else
            :file-name="item.url"
            mode="aspectFill"
            image-class="media-img"
          />
          <view class="media-remove" @click.stop="removeMedia(index)">
            <text class="remove-x">×</text>
          </view>
        </view>

        <view
          v-if="mediaList.length < 9"
          class="media-cell add-cell"
          @click="chooseImages"
        >
          <image src="/static/img/common/add-aux.svg" class="add-icon" mode="aspectFit" />
        </view>
      </view>
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import BeaverLayout from '@/component/ui/layout/layout.vue'
import BeaverImage from '@/component/ui/image/image.vue'
import { createPostApi } from '@/api/circle'
import { uploadFileApi } from '@/api/file'
import { showToast } from '@/component/ui/toast/index'

interface IMediaItem {
  key: string
  localPath: string
  url: string
}

const MAX_MEDIA = 9

export default {
  name: 'CirclePost',
  components: { BeaverLayout, BeaverImage },
  setup() {
    const circleId = ref('')
    const content = ref('')
    const mediaList = ref<IMediaItem[]>([])
    const submitting = ref(false)

    const canPost = computed(
      () => content.value.trim().length > 0 || mediaList.value.length > 0,
    )

    onLoad((query) => {
      circleId.value = (query?.circleId as string) || ''
    })

    const uploadOne = async (item: IMediaItem) => {
      try {
        const res = await uploadFileApi(item.localPath)
        if (!res?.fileUrl) {
          throw new Error('empty fileUrl')
        }
        const target = mediaList.value.find(m => m.key === item.key)
        if (!target) return
        target.url = res.fileUrl
      } catch {
        mediaList.value = mediaList.value.filter(m => m.key !== item.key)
        showToast('上传图片失败', 2000, 'none')
      }
    }

    const chooseImages = () => {
      if (submitting.value) return
      const remaining = MAX_MEDIA - mediaList.value.length
      if (remaining <= 0) return
      uni.chooseImage({
        count: remaining,
        sizeType: ['compressed'],
        sourceType: ['album'],
        success: res => {
          const paths = res.tempFilePaths || []
          paths.slice(0, remaining).forEach((path, index) => {
            const item: IMediaItem = {
              key: `${Date.now()}_${index}_${Math.random().toString(36).slice(2)}`,
              localPath: path,
              url: '',
            }
            mediaList.value.push(item)
            void uploadOne(item)
          })
        },
      })
    }

    const removeMedia = (index: number) => {
      mediaList.value.splice(index, 1)
    }

    const submit = async () => {
      if (submitting.value || !circleId.value) return
      if (!canPost.value) {
        showToast('请输入内容或添加图片', 2000, 'none')
        return
      }
      if (mediaList.value.some(m => !m.url)) {
        showToast('图片上传中，请稍候', 2000, 'none')
        return
      }
      submitting.value = true
      try {
        const res = await createPostApi({
          circleId: circleId.value,
          content: content.value.trim(),
          files: mediaList.value.length
            ? mediaList.value.map(m => ({ fileKey: m.url, type: 2 }))
            : undefined,
        })
        if (res.code === 0) {
          showToast('发布成功')
          uni.navigateBack()
        } else {
          showToast(res.msg || '发布失败', 2000, 'none')
        }
      } finally {
        submitting.value = false
      }
    }

    return {
      content,
      mediaList,
      submitting,
      canPost,
      chooseImages,
      removeMedia,
      submit,
      goBack: () => uni.navigateBack(),
    }
  },
}
</script>

<style lang="less" scoped>
.publish-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16rpx 32rpx;
  border-radius: 32rpx;
  background: #ff7d45;

  &.disabled {
    background: #e0e0e0;

    .publish-text {
      color: #9e9e9e;
    }
  }

  &:active {
    opacity: 0.85;
  }

  .publish-text {
    font-size: 28rpx;
    font-weight: 600;
    line-height: 1.2;
    color: #fff;
  }

  .btn-spinner {
    width: 28rpx;
    height: 28rpx;
    border-radius: 50%;
    border: 4rpx solid rgba(255, 255, 255, 0.4);
    border-top-color: #fff;
    animation: circle-post-spin 0.8s linear infinite;
  }
}

@keyframes circle-post-spin {
  to {
    transform: rotate(360deg);
  }
}

.form {
  padding: 48rpx;
}

.editor {
  width: 100%;
  min-height: 240rpx;
  padding: 0;
  font-size: 32rpx;
  line-height: 1.5;
  color: #2d3436;
  background: transparent;
  box-sizing: border-box;
}

.counter {
  text-align: right;
  font-size: 24rpx;
  color: #b2bec3;
}

.media-grid {
  margin-top: 48rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 24rpx;
}

.media-cell {
  position: relative;
  width: calc((100% - 48rpx) / 3);
  aspect-ratio: 1;
  border-radius: 16rpx;
  overflow: hidden;
  background: #f0f2f5;

  .media-img {
    width: 100%;
    height: 100%;
    display: block;
  }

  .media-remove {
    position: absolute;
    top: 8rpx;
    right: 8rpx;
    width: 48rpx;
    height: 48rpx;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;

    .remove-x {
      color: #fff;
      font-size: 32rpx;
      font-weight: 700;
      line-height: 1;
    }
  }

  &.add-cell {
    box-sizing: border-box;
    background: #f0f2f5;
    border: 1px solid #e0e0e0;
    display: flex;
    align-items: center;
    justify-content: center;

    .add-icon {
      width: 80rpx;
      height: 80rpx;
    }
  }
}
</style>
