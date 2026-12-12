<template>
  <view class="message-body">
    <textMessage
      v-if="msgType === MessageType.TEXT"
      :content="message.textMsg?.content || ''"
      :is-self="isSelf"
      @longpress="onLongPress"
    />
    <replyMessage
      v-else-if="msgType === MessageType.REPLY"
      :reply-msg="message.replyMsg || {}"
      :is-self="isSelf"
      @longpress="onLongPress"
    />
    <imageMessage
      v-else-if="msgType === MessageType.IMAGE && message.imageMsg"
      :file-name="message.imageMsg.fileName"
      :width="message.imageMsg.width"
      :height="message.imageMsg.height"
      @longpress="onLongPress"
      @preview="previewImage(message.imageMsg.fileName)"
      @load="$emit('scroll-bottom')"
    />
    <videoMessage
      v-else-if="msgType === MessageType.VIDEO && message.videoMsg"
      :file-name="message.videoMsg.fileName"
      :file-url="videoFileUrl"
      :thumbnail-url="videoThumbUrl"
      :thumbnail-file-name="videoThumbFile"
      :width="message.videoMsg.width"
      :height="message.videoMsg.height"
      :duration="message.videoMsg.duration"
      @longpress="onLongPress"
    />
    <voiceMessage
      v-else-if="msgType === MessageType.VOICE && message.voiceMsg"
      :file-name="message.voiceMsg.fileName"
      :file-url="voiceFileUrl"
      :duration="message.voiceMsg.duration"
      :message-id="messageId"
      :is-self="isSelf"
      @longpress="onLongPress"
    />
    <fileMessage
      v-else-if="msgType === MessageType.FILE && message.fileMsg"
      :file-name="message.fileMsg.fileName"
      :file-url="fileUrl"
      :size="fileSize"
      :is-self="isSelf"
      @longpress="onLongPress"
    />
    <emojiMessage
      v-else-if="msgType === MessageType.EMOJI && message.emojiMsg"
      :file-name="message.emojiMsg.fileName"
      @longpress="onLongPress"
      @preview="previewImage(message.emojiMsg.fileName)"
    />
    <forwardMessage
      v-else-if="msgType === MessageType.FORWARD && message.forwardMsg"
      :forward-msg="message.forwardMsg"
      :is-self="isSelf"
      @longpress="onLongPress"
    />
    <callMessage
      v-else-if="msgType === MessageType.CALL"
      :call-msg="message.callMsg || {}"
      :is-self="isSelf"
      @longpress="onLongPress"
    />
    <markdownMessage
      v-else-if="msgType === MessageType.MARKDOWN && message.markdownMsg"
      :markdown-msg="message.markdownMsg"
      :is-self="isSelf"
      @longpress="onLongPress"
    />
    <audioFileMessage
      v-else-if="msgType === MessageType.AUDIO_FILE && message.audioFileMsg"
      :audio-file-msg="message.audioFileMsg"
      :is-self="isSelf"
      @longpress="onLongPress"
    />
    <cardMessage
      v-else-if="msgType === MessageType.CARD && message.cardMsg"
      :card-msg="message.cardMsg"
      :is-self="isSelf"
      @longpress="onLongPress"
    />
    <linkMessage
      v-else-if="msgType === MessageType.LINK && message.linkMsg"
      :link-msg="message.linkMsg"
      :is-self="isSelf"
      @longpress="onLongPress"
    />
    <markdownMessage
      v-else-if="msgType === MessageType.CLOUD_DOC && message.cloudDocMsg"
      :markdown-msg="cloudAsMarkdown"
      :is-self="isSelf"
      @longpress="onLongPress"
    />
    <unknownMessage v-else @longpress="onLongPress" />
  </view>
</template>

<script lang="ts">
import { computed } from 'vue'
import { MessageType } from '@/types/store/message'
import type { IMsg } from '@/types/ajax/chat'
import { previewOnlineFileApi } from '@/api/file'
import textMessage from './text.vue'
import replyMessage from './reply.vue'
import imageMessage from './image.vue'
import videoMessage from './video.vue'
import voiceMessage from './voice.vue'
import fileMessage from './file.vue'
import emojiMessage from './emoji.vue'
import forwardMessage from './forward.vue'
import callMessage from './call.vue'
import markdownMessage from './markdown.vue'
import audioFileMessage from './audioFile.vue'
import cardMessage from './card.vue'
import linkMessage from './link.vue'
import unknownMessage from './unknown.vue'

function pickUrl(payload: Record<string, unknown> | undefined, key = 'fileUrl') {
  const v = payload?.[key]
  return typeof v === 'string' ? v : ''
}

export default {
  name: 'ChatMessageBody',
  components: {
    textMessage,
    replyMessage,
    imageMessage,
    videoMessage,
    voiceMessage,
    fileMessage,
    emojiMessage,
    forwardMessage,
    callMessage,
    markdownMessage,
    audioFileMessage,
    cardMessage,
    linkMessage,
    unknownMessage,
  },
  props: {
    message: { type: Object as () => IMsg, default: () => ({ type: 0 }) },
    messageId: { type: String, default: '' },
    isSelf: { type: Boolean, default: false },
  },
  emits: ['longpress', 'scroll-bottom'],
  setup(props, { emit }) {
    const msgType = computed(() => Number(props.message?.type ?? 0))

    const voiceFileUrl = computed(() =>
      pickUrl(props.message.voiceMsg as Record<string, unknown>),
    )
    const videoFileUrl = computed(() =>
      pickUrl(props.message.videoMsg as Record<string, unknown>),
    )
    const videoThumbUrl = computed(() => {
      const v = props.message.videoMsg as Record<string, unknown> | undefined
      return pickUrl(v, 'thumbnailUrl')
    })
    const videoThumbFile = computed(() => {
      const v = props.message.videoMsg as Record<string, unknown> | undefined
      const thumb = pickUrl(v, 'thumbnailFileName')
      return thumb
    })
    const fileUrl = computed(() =>
      pickUrl(props.message.fileMsg as Record<string, unknown>),
    )
    const fileSize = computed(() => {
      const s = (props.message.fileMsg as { size?: number } | undefined)?.size
      return Number(s) || 0
    })

    const cloudAsMarkdown = computed(() => {
      const raw = props.message.cloudDocMsg as { title?: string; content?: string } | undefined
      return {
        title: raw?.title || '云文档',
        content: raw?.content || '',
      }
    })

    const onLongPress = (e: Event) => emit('longpress', e)

    const previewImage = (fileName: string) => {
      uni.previewImage({
        current: 0,
        urls: [previewOnlineFileApi(fileName)],
      })
    }

    return {
      MessageType,
      msgType,
      voiceFileUrl,
      videoFileUrl,
      videoThumbUrl,
      videoThumbFile,
      fileUrl,
      fileSize,
      cloudAsMarkdown,
      onLongPress,
      previewImage,
    }
  },
}
</script>