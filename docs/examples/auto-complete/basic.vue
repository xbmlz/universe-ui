<script setup lang="ts">
import { AutoComplete } from '@universe-ui/vue'
import { ref } from 'vue'

const keyword = ref('')
const options = ['北京', '上海', '广州', '深圳', '杭州', '成都', '南京', '武汉']
</script>

<template>
  <div class="auto-complete-demo">
    <AutoComplete
      v-model="keyword"
      :options="options"
      label="城市"
      placeholder="输入城市名称自动补全"
      clearable
    />
  </div>
</template>

<style scoped>
.auto-complete-demo {
  max-width: 360px;
}
</style>
