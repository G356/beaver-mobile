<template>
	<view class="add-person">
		<view class="person-search">
			<uni-icons type="left" color="#333" size="26" @click="goBack"></uni-icons>
			<view class="search-box">
				<uni-icons type="search" color="#888B92" size="20"></uni-icons>
				<input
					type="text"
					placeholder-class="place"
				v-model="keyword"
				placeholder="请输入用户ID或邮箱"
				/>
			</view>
			<view @click="getFriendInfo">搜索</view>
		</view>
		<view class="content">
			<view v-if="userInfo" class="user">
				<view class="info">
					<image :src="APP_CONFIG.logo" mode="aspectFill" />
					<view class="info-right">
						<text class="nickname">{{ userInfo.nickname }}</text>
						<view v-if="!userInfo.isFriend" class="add-btn" @click="confirmAddPerson">添加</view>
						<view v-else class="added-tip">已是好友</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>
<script lang="ts">
	import { defineComponent, ref } from 'vue'
	import { applyAddFriendApi, getSearchFriendApi } from '@/api/friend'
	import type { ISearchRes } from '@/types/ajax/friend'
	import { APP_CONFIG } from '@/config/data'

	export default defineComponent({
		setup() {
			const keyword = ref('')
			const searchType = ref<'userId' | 'email'>('userId')
			const userInfo = ref<ISearchRes | null>(null)

			const getFriendInfo = async () => {
				const value = keyword.value.trim()
				if (!value) {
					uni.showToast({ title: '请输入用户ID或邮箱', icon: 'none' })
					return
				}
				const type = value.includes('@') ? 'email' : 'userId'
				searchType.value = type
				const res = await getSearchFriendApi({ keyword: value, type })
				if (res.code === 0 && res.result) {
					userInfo.value = res.result
				} else {
					userInfo.value = null
					uni.showToast({ title: res.msg || '未找到用户', icon: 'none' })
				}
			}

			const goBack = () => {
				uni.switchTab({ url: '/pages/contact/list/list' })
			}

			const confirmAddPerson = async () => {
				if (!userInfo.value) {
					return
				}
				const res = await applyAddFriendApi({
					friendId: userInfo.value.userId,
					verify: '你好',
					source: searchType.value,
				})
				if (res.code === 0) {
					uni.showToast({ title: '已发送申请', icon: 'success' })
				} else {
					uni.showToast({ title: res.msg || '添加失败', icon: 'none' })
				}
			}

			return {
				keyword,
				getFriendInfo,
				userInfo,
				goBack,
				confirmAddPerson,
				APP_CONFIG,
			}
		},
	})
</script>

<style lang="less" scoped>
	.add-person {
		width: 100%;
		height: 100%;
		background: #f5f8ff;
		box-sizing: border-box;
		color: #333;

		.person-search {
			display: flex;
			gap: 10rpx;
			padding: 20rpx 10rpx;
			align-items: center;
			color: #409eff;
			background-color: #fff;

			.search-box {
				flex: 1;
				display: flex;
				color: #333;
				padding: 14rpx;
				background-color: #f5f8ff;
				border-radius: 10rpx;
				align-items: center;
				gap: 8rpx;

				input {
					flex: 1;
				}
			}
		}

		.content {
			padding: 20rpx;

			.info {
				display: flex;
				gap: 20rpx;
				padding: 24rpx;
				background: #fff;
				border-radius: 12rpx;

				image {
					width: 88rpx;
					height: 88rpx;
					border-radius: 8rpx;
				}

				.info-right {
					flex: 1;
					display: flex;
					align-items: center;
					justify-content: space-between;

					.nickname {
						font-size: 30rpx;
					}

					.add-btn {
						color: #409eff;
						font-size: 28rpx;
					}

					.added-tip {
						color: #999;
						font-size: 26rpx;
					}
				}
			}
		}
	}
</style>