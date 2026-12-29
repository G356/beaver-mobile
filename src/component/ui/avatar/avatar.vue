<template>
  <view
    class="beaver-avatar"
    :class="imageClass"
    :style="rootStyle"
    @click="$emit('click', $event)"
  >
    <BeaverImage
      v-if="avatarFileName"
      :file-name="avatarFileName"
      :mode="mode"
      :lazy-load="lazyLoad"
      image-class="beaver-avatar__img"
      :image-style="innerImageStyle"
      @load="$emit('load', $event)"
      @error="onImageError"
    />
    <view v-else class="beaver-avatar__placeholder">
      <text class="beaver-avatar__letter">{{ initialLetter }}</text>
    </view>
  </view>
</template>

<script lang="ts">
import { computed, ref, watch } from 'vue';
import BeaverImage from '../image/image.vue';
import { useFriendStore } from '@/pinia/friend/friend';
import { useGroupStore } from '@/pinia/group/group';
import { useCircleStore } from '@/pinia/circle/circle';
import { useUserStore } from '@/pinia/user/user';
import { userService } from '@/core/database/services/user/user';
import { getChatType } from '@/core/business/chat/conversation';
import { StorageUtil } from '@/utils/storage/storageUtil';

export default {
  name: 'AvatarImage',
  components: {
    BeaverImage,
  },
  props: {
    userId: {
      type: String,
      default: '',
    },
    conversationId: {
      type: String,
      default: '',
    },
    fileName: {
      type: String,
      default: '',
    },
    mode: {
      type: String,
      default: 'aspectFill',
    },
    lazyLoad: {
      type: Boolean,
      default: true,
    },
    imageClass: {
      type: String,
      default: '',
    },
    imageStyle: {
      type: Object,
      default: () => ({}),
    },
    sizeRpx: {
      type: Number,
      default: 72,
    },
  },
  emits: ['load', 'error', 'click'],
  setup(props: any, { emit }) {
    const friendStore = useFriendStore();
    const groupStore = useGroupStore();
    const circleStore = useCircleStore();
    const userStore = useUserStore();
    const imageBroken = ref(false);

    const avatarFileName = computed(() => {
      if (imageBroken.value) {
        return '';
      }
      if (props.fileName) {
        return props.fileName;
      }

      const selfId = StorageUtil.getString('userId') || userStore.userInfo?.userId || '';

      if (props.userId) {
        if (props.userId === selfId) {
          const me = userStore.userInfo as { fileName?: string; avatar?: string };
          return me?.fileName || me?.avatar || '';
        }
        const friendInfo = friendStore.getFriendByUserId(props.userId);
        if (friendInfo?.fileName) {
          return friendInfo.fileName;
        }
        const userRow = userService.list().find(u => u.userId === props.userId);
        if (userRow?.avatar) {
          return userRow.avatar;
        }
      }

      if (props.conversationId) {
        const chatType = getChatType(props.conversationId);
        if (chatType === 'single') {
          const friendInfo = friendStore.getFriendByConversationId(props.conversationId);
          return friendInfo?.fileName || '';
        }
        if (props.conversationId.startsWith('circle_')) {
          return circleStore.getCircleById(props.conversationId)?.avatar || '';
        }
        const groupInfo = groupStore.getGroupById(props.conversationId);
        return groupInfo?.avatar || '';
      }

      return '';
    });

    const displayName = computed(() => {
      if (props.userId) {
        const selfId = StorageUtil.getString('userId') || '';
        if (props.userId === selfId) {
          return userStore.userInfo?.nickName || '';
        }
        const friend = friendStore.getFriendByUserId(props.userId);
        return friend?.notice || friend?.nickname || '';
      }
      return '';
    });

    const initialLetter = computed(() => {
      const name = displayName.value.trim();
      if (name) {
        return name.slice(0, 1);
      }
      return '?';
    });

    const rootStyle = computed(() => ({
      width: `${props.sizeRpx}rpx`,
      height: `${props.sizeRpx}rpx`,
      borderRadius: `${Math.round(props.sizeRpx * 0.22)}rpx`,
      ...props.imageStyle,
    }));

    const innerImageStyle = computed(() => ({
      width: '100%',
      height: '100%',
      display: 'block',
    }));

    const onImageError = (e: unknown) => {
      imageBroken.value = true;
      emit('error', e);
    };

    watch(
      () => [props.fileName, props.userId, props.conversationId] as const,
      () => {
        imageBroken.value = false;
      },
    );

    return {
      avatarFileName,
      rootStyle,
      innerImageStyle,
      initialLetter,
      onImageError,
    };
  },
};
</script>

<style lang="less" scoped>
.beaver-avatar {
  flex-shrink: 0;
  overflow: hidden;
  background: #f1f2f6;
  box-sizing: border-box;

  :deep(.beaver-avatar__img) {
    width: 100%;
    height: 100%;
    display: block;
  }

  .beaver-avatar__placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #dfe6e9;
  }

  .beaver-avatar__letter {
    font-size: 28rpx;
    color: #636e72;
    font-weight: 500;
  }
}
</style>