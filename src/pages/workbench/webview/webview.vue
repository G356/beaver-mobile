<template>
  <view class="page">
    <BeaverLayout :title="title" :show-back="true" @back="goBack">
      <web-view v-if="url" :src="url" class="web" />
    </BeaverLayout>
  </view>
</template>

<script lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import BeaverLayout from '@/component/layout/layout.vue';

export default {
  name: 'WebviewPage',
  components: { BeaverLayout },
  setup() {
    const url = ref('');
    const title = ref('');

    onLoad((query: Record<string, string>) => {
      if (query.url) url.value = decodeURIComponent(query.url);
      if (query.title) title.value = decodeURIComponent(query.title);
    });

    return {
      url,
      title,
      goBack: () => uni.navigateBack(),
    };
  },
};
</script>

<style lang="less" scoped>
.web {
  width: 100%;
  height: calc(100vh - 88px);
}
</style>