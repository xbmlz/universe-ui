<script setup lang="ts">
import { Button, ConfigProvider, Input } from '@universe-ui/vue'
import { ref } from 'vue'

const text = ref('')
</script>

<template>
  <ConfigProvider
    size="sm"
    :components="{ Button: { size: 'lg' } }"
  >
    <div class="ud-demo-col" style="width: 100%; max-width: 360px">
      <Input v-model="text" placeholder="全局 sm 输入框" />
      <Button type="primary">
        组件级 lg 按钮
      </Button>
    </div>
  </ConfigProvider>
</template>
