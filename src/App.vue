<template>
  <incomingCallBanner />
</template>

<script lang="ts">
import { onLaunch, onShow } from "@dcloudio/uni-app";
import { StorageUtil } from '@/utils/storage/storageUtil';
import { useThemeStore } from '@/pinia/theme/theme'
import Logger from '@/utils/logger/logger'
import incomingCallBanner from '@/component/call/incomingCallBanner.vue'
import { initDeviceProfile } from '@/utils/device/deviceProfile'
import { applyBeaverMobileUserAgent } from '@/utils/device/userAgent'
import { runLoggedInBootstrap } from '@/app/loggedInBootstrap'
import { syncManager } from '@/core/datasync/manager'
import WsManager from '@/ws-manager/ws'

export default {
  components: { incomingCallBanner },
	setup() {
		const logger = new Logger('应用启动');		
		onLaunch(() => {
			console.log("App Launch");
			void (async () => {
				initDeviceProfile();
				await applyBeaverMobileUserAgent();

				const themeStore = useThemeStore();
				themeStore.initTheme();

				if (!StorageUtil.getString('token')) {
					uni.reLaunch({
						url: '/pages/auth/login/login'
					});
					return;
				}

				try {
					await runLoggedInBootstrap();
				} catch (e) {
					logger.error({
						text: '已登录启动失败',
						data: { error: e instanceof Error ? e.message : String(e) },
					});
				}
			})();
		});

		onShow(() => {
			if (!StorageUtil.getString('token')) {
				return;
			}
			if (!WsManager.isConnected) {
				void WsManager.initSocket().catch(() => {});
			}
			void syncManager.autoSync({ isBackground: true });
		});

		return {
		};
	}
};
</script>


<style>

page {
	height: 100vh;
}

#app {
	color: #333;
}

:deep(.uni-app--showtabbar uni-page-wrapper::after) {
	display: none !important;
	height: 0 !important;
}

::-webkit-scrollbar {
	display: none;
	width: 0 !important;
	height: 0 !important;
	-webkit-appearance: none;
	background: transparent;
	color: transparent;
}
</style>