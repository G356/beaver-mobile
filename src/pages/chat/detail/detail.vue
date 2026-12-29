<template>
	<view class="container">
		<!-- 顶部渐变区域 -->
		<view class="gradient-top"></view>

		<!-- 头部导航 -->
		<HeaderComponent
			:title="displayTitle"
			:show-back="true"
			background="#ffffff"
			@back="goBack"
			mode="fixed"
		>
			<template #center>
				<view class="header-title-wrap">
					<text class="header-title-text">{{ displayTitle }}</text>
					<ChatTypeBadge :chat-type="conversationInfo?.chatType || 0" />
				</view>
			</template>
			<template #right>
				<view v-if="multiSelectMode" class="header-cancel" @click="cancelMultiSelect">取消</view>
				<view v-else class="header-button" @click="handleClickMore">
					<image src="/static/img/chat/more.svg" mode="aspectFit" class="header-icon" />
				</view>
			</template>
		</HeaderComponent>

		<!-- 聊天内容区域 -->
		<MessageList ref="contentRef" :messages="messages" :wh="0" :conversation-id="conversationId"
			class="chat-container" />

		<!-- 底部输入区域 -->
		<InputBar v-if="!multiSelectMode" :chatType="chatType" />
		<MultiSelectBar v-else />
	</view>
</template>

<script lang="ts">
import {
	ref,
	computed,
	nextTick,
	onMounted,
	onBeforeUnmount,
	watch,
} from 'vue';
import HeaderComponent from "@/component/ui/header/header.vue";
import ChatTypeBadge from "@/component/ui/chatTypeBadge/chatTypeBadge.vue";
import { useUserStore } from '@/pinia/user/user';
import { useFriendStore } from '@/pinia/friend/friend';
import { useGroupStore } from '@/pinia/group/group';
import { parseConversation, getChatType as resolveChatType } from '@/core/business/chat/conversation';
import messageList from './components/content/messageList.vue'
import inputBar from './components/bottom/inputBar.vue'
import multiSelectBar from './components/bottom/multiSelectBar.vue'
import { onLoad } from '@dcloudio/uni-app';
import { userConversationBusiness } from '@/core/business/chat/userConversation';
import { useMessageStore } from '@/pinia/message/message';
import { useConversationStore } from '@/pinia/conversation/conversation';
import type { IChatInfo, IMessage } from '@/types/ajax/chat';
import { MessageStatus } from '@/types/store/message';
import { getChatType } from '@/core/business/chat/conversation';

import { usePageChatStore } from '@/pinia/page/pageChat/pageChat';

export default {
	name: 'ChatPage',
	components: {
		HeaderComponent,
		ChatTypeBadge,
		MessageList: messageList,
		InputBar: inputBar,
		MultiSelectBar: multiSelectBar,
	},
	setup() {
		const chatStore = useMessageStore();
		const conversationStore = useConversationStore();
		const userStore = useUserStore();
		const friendStore = useFriendStore();
		const groupStore = useGroupStore();
		const pageChatStore = usePageChatStore();
		const contentRef = ref(null);

		// 基础状态
		const conversationId = ref<string>('');
		const chatType = ref('single');

		// 从 Store 获取消息列表
		const messages = computed(() => {
			const base = chatStore.getChatHistory(conversationId.value);
			const streams = chatStore.getStreamDrafts(conversationId.value);
			return streams.length ? [...base, ...streams] : base;
		});

		// 从 Store 获取加载状态
		const loading = computed(() =>
			chatStore.loadingStates.get(conversationId.value) || false
		);

		// 从 Store 获取是否有更多消息
		const hasMore = computed(() => {
			const history = chatStore.getChatHistory(conversationId.value);
			return history.length >= 20; // 或其他判断逻辑
		});

		// 从 Store 获取会话信息
		const conversationInfo = computed<IChatInfo | null>(() =>
			conversationStore.getConversationInfo(conversationId.value)
		);

		// 发送消息
		const handleSendMessage = async (message: IMessage) => {
			try {
				// 消息发送已在 messageManager 中处理，这里只需要滚动到底部
				await nextTick();
				scrollToBottom();
			} catch (err) {
				console.error('处理消息失败:', err);
			}
		};

		// 监听消息变化，自动滚动到底部
		const handleMessageChange = () => {
			nextTick(() => {
				scrollToBottom();
			});
		};

		// 加载更多消息
		const loadMoreMessages = async () => {
			if (loading.value) return;
			await chatStore.loadMoreMessages(conversationId.value);
		};

		// 滚动到底部
		const scrollToBottom = () => {
			nextTick(() => {
				if (contentRef.value) {
					// 确保组件实现了这个方法
					contentRef.value.scrollToBottom?.();
				}
			});
		};

		onLoad((option: any) => {
			conversationId.value = option.id;
			chatType.value = getChatType(option.id);
			conversationStore.setCurrentChat(conversationId.value);
			pageChatStore.setConversationId(conversationId.value);
			conversationStore.loadFromLocal();
			void conversationStore.refreshFromServer();
		});

		const truncateTitle = (title: string) =>
			title.length <= 10 ? title : `${title.slice(0, 10)}...`;

		const displayTitle = computed(() => {
			const cid = conversationId.value;
			if (!cid) return '聊天';
			const info = conversationStore.getConversationInfo(cid);
			if (resolveChatType(cid) === 'group') {
				const group = groupStore.getGroupById(cid);
				const name = group?.title || info?.nickname || '';
				return truncateTitle(name || '群聊');
			}
			const selfId = userStore.userInfo?.userId || '';
			const friendId = parseConversation(cid, selfId);
			const friend = friendId ? friendStore.getFriendByUserId(friendId) : null;
			const name =
				friend?.notice
				|| friend?.nickname
				|| info?.nickname
				|| '';
			return truncateTitle(name || '聊天');
		});

		watch(
			() => pageChatStore.userMessageSequence,
			(seq) => {
				if (seq > 0) {
					userConversationBusiness.markAsRead(conversationId.value);
					handleMessageChange();
				}
			},
		);

		onMounted(() => {
			void chatStore.openConversation(conversationId.value).then(() => {
				userConversationBusiness.markAsRead(conversationId.value);
			});
		});

		onBeforeUnmount(() => {
			pageChatStore.persistDraft();
			pageChatStore.reset();
		});

		const goBack = () => {
			uni.navigateBack({ delta: 1 });
		};

		const multiSelectMode = computed(() => pageChatStore.multiSelectMode);

		const cancelMultiSelect = () => {
			pageChatStore.cancelMultiSelect();
		};

		const handleClickMore = () => {
			const cid = conversationId.value;
			const path = chatType.value === 'single'
				? '/pages/chat/setting/private/private'
				: '/pages/chat/setting/group/group';
			uni.navigateTo({
				url: `${path}?id=${encodeURIComponent(cid)}`,
			});
		};

		return {
			conversationInfo,
			conversationId,
			displayTitle,
			chatType,
			messages,
			loading,
			hasMore,
			contentRef,
			handleSendMessage,
			handleMessageChange,
			loadMoreMessages,
			goBack,
			handleClickMore,
			multiSelectMode,
			cancelMultiSelect
		};
	}
};
</script>

<style lang="scss" scoped>
.container {
	min-height: 100vh;
	background-color: #f5f5f5;
	display: flex;
	flex-direction: column;
	position: relative;
	height: 100vh;
}

/* 顶部渐变区域 */
.gradient-top {
	height: 320rpx;
	background: linear-gradient(180deg, rgba(255, 125, 69, 0.08) 0%, rgba(255, 255, 255, 0) 100%);
	position: absolute;
	width: 100%;
	top: 0;
	left: 0;
	z-index: -1;
}

/* 头部标题 + 会话类型标识 */
.header-title-wrap {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 12rpx;
	max-width: 420rpx;

	.header-title-text {
		font-size: 34rpx;
		font-weight: 600;
		color: #2d3436;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
}

/* 头部按钮 */
.header-cancel {
	font-size: 28rpx;
	color: #ff7d45;
	padding: 0 16rpx;
	line-height: 72rpx;
}

.header-button {
	width: 72rpx;
	height: 72rpx;
	border-radius: 36rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: all 0.2s;
	position: relative;
	z-index: 2;
	flex-shrink: 0;

	&:active {
		background-color: rgba(0, 0, 0, 0.04);
	}
}

.header-icon {
	width: 44rpx;
	height: 44rpx;
	opacity: 0.9;
}

/* 聊天内容区域 */
.chat-container {
	flex: 1;
	overflow: hidden;
	position: relative;
	z-index: 2;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	// height: calc(100vh - 88rpx - 120rpx - constant(safe-area-inset-bottom));
	// height: calc(100vh - 88rpx - 120rpx - env(safe-area-inset-bottom));
}

/* 输入区域包装器 */
.input-wrapper {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	z-index: 3;
	background-color: #FFFFFF;
	box-shadow: 0 -2rpx 8rpx rgba(0, 0, 0, 0.04);
}

.voice-message {
	display: flex;
	align-items: center;
	padding: 16rpx 24rpx;
	background-color: #fff;
	border-radius: 32rpx;
	max-width: 70%;

	.voice-icon {
		width: 40rpx;
		height: 40rpx;
		margin-right: 16rpx;
	}

	.voice-duration {
		font-size: 28rpx;
		color: #333;
	}
}

.error-tip {
	position: fixed;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	background: rgba(0, 0, 0, 0.7);
	padding: 20rpx 32rpx;
	border-radius: 16rpx;
	display: flex;
	align-items: center;

	text {
		color: #FFFFFF;
		font-size: 28rpx;
		margin-right: 16rpx;
	}

	.retry {
		color: #FF7D45;
		text-decoration: underline;
	}
}
</style>