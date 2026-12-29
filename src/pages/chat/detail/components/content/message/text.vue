<template>
  <view class="bubble text-bubble" @longpress="$emit('longpress', $event)">
    <text v-if="!useRichText" class="text">{{ content }}</text>
    <rich-text v-else :nodes="nodes" class="text rich" />
  </view>
</template>

<script lang="ts">
import { computed, watch } from 'vue'
import { buildTextRichHtml, textNeedsRichText } from './richText'
import { useGroupMemberStore } from '@/pinia/group/groupMember'
import { useUserStore } from '@/pinia/user/user'
import { parseGroupIdFromConversation } from '@/core/business/group/group'
import { buildMentionTargets } from '@/core/business/chat/mention'
import type { IMentionRender } from '@/core/business/chat/mention'

export default {
  name: 'ChatMessageText',
  props: {
    content: { type: String, default: '' },
    isSelf: { type: Boolean, default: false },
    /** 群聊时传入所在会话 ID，用于按 atUserIds 反查群成员昵称做 @ 高亮 */
    conversationId: { type: String, default: '' },
    atUserIds: { type: Array as () => string[], default: () => [] },
    atAll: { type: Boolean, default: false },
  },
  emits: ['longpress'],
  setup(props) {
    const groupMemberStore = useGroupMemberStore()
    const userStore = useUserStore()

    const groupId = computed(() => parseGroupIdFromConversation(props.conversationId || ''))

    // 按需加载群成员：消息文本里的 @昵称 需要反查 atUserIds 对应昵称
    watch(
      groupId,
      async (id) => {
        if (!id) return
        if (groupMemberStore.getMembersByGroupId(id).length) return
        try {
          await groupMemberStore.init(id)
        } catch {
          // 加载失败时退回纯文本展示，下次进入再补
        }
      },
      { immediate: true },
    )

    const mention = computed<IMentionRender | null>(() => {
      if (!props.atAll && !(props.atUserIds && props.atUserIds.length)) return null
      void groupMemberStore.version
      const members = groupId.value
        ? groupMemberStore.getMembersByGroupId(groupId.value)
        : []
      const targets = buildMentionTargets(
        { atUserIds: props.atUserIds, atAll: props.atAll },
        members,
      )
      if (!targets.size) return null
      return {
        targets,
        selfId: userStore.userInfo?.userId || '',
      }
    })

    const useRichText = computed(() => textNeedsRichText(props.content, mention.value))
    const nodes = computed(() => buildTextRichHtml(props.content, props.isSelf, mention.value))
    return { nodes, useRichText }
  },
}
</script>

<style lang="less" scoped>
.text-bubble {
  .text {
    font-size: 30rpx;
    line-height: 42rpx;
    color: #333;
    word-break: break-word;
    white-space: pre-wrap;
  }

  .rich {
    display: block;
    word-break: break-word;
  }
}
</style>