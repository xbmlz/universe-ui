<script setup lang="ts">
import { InputChips } from '@universe-ui/vue'
import { ref } from 'vue'

const tags = ref(['设计', '研发'])
</script>

<template>
  <div class="input-chips-demo">
    <InputChips
      v-model="tags"
      label="协作团队"
      placeholder="输入后按回车添加"
      :max="5"
      message="支持用逗号或回车分隔多个标签"
    />
  </div>
</template>

<style scoped>
.input-chips-demo {
  max-width: 440px;
}
</style>
