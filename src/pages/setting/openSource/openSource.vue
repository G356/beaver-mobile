<template>
  <BeaverLayout title="开源致谢" :show-back="true" :scrollable="true" @back="goBack">
    <view class="content">
      <view v-for="repo in repos" :key="repo.url" class="repo" @click="openLink(repo.url)">
        <text class="name">{{ repo.name }}</text>
        <text class="desc">{{ repo.desc }}</text>
      </view>
      <view class="footer">
        <text class="link" @click="openLink(licenseUrl)">许可与商业说明</text>
      </view>
    </view>
  </BeaverLayout>
</template>

<script lang="ts">
import BeaverLayout from '@/component/ui/layout/layout.vue';

const repos = [
  { name: 'beaver-server', desc: '后端微服务核心仓', url: 'https://github.com/beaver-im/beaver-server' },
  { name: 'beaver-flutter', desc: '移动端 Flutter', url: 'https://github.com/beaver-im/beaver-flutter' },
  { name: 'beaver-desktop', desc: '桌面端 Electron', url: 'https://github.com/beaver-im/beaver-desktop' },
  { name: 'beaver-uniapp', desc: '跨端 uni-app', url: 'https://github.com/beaver-im/beaver-uniapp' },
  { name: 'beaver-web-manager', desc: '后台管理系统', url: 'https://github.com/beaver-im/beaver-web-manager' },
  { name: 'beaver-docs', desc: '项目文档', url: 'https://github.com/beaver-im/beaver-docs' },
];

export default {
  name: 'OpenSource',
  components: { BeaverLayout },
  setup() {
    const licenseUrl = 'https://beaver-im.github.io/beaver-docs/community/license.html';
    const goBack = () => uni.navigateBack();
    const openLink = (url: string) => {
      uni.navigateTo({
        url: `/pages/common/webview/webview?url=${encodeURIComponent(url)}&title=${encodeURIComponent('链接')}`,
      });
    };
    return { repos, licenseUrl, goBack, openLink };
  },
};
</script>

<style lang="less" scoped>
.content {
  padding: 24rpx;

  .repo {
    background: #fff;
    border-radius: 16rpx;
    padding: 28rpx;
    margin-bottom: 16rpx;

    .name {
      display: block;
      font-size: 30rpx;
      font-weight: 600;
      color: #2d3436;
    }

    .desc {
      display: block;
      margin-top: 8rpx;
      font-size: 24rpx;
      color: #636e72;
    }
  }

  .footer {
    text-align: center;
    padding: 32rpx;

    .link {
      color: #ff7d45;
      font-size: 26rpx;
    }
  }
}
</style>