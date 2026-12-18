<script setup lang="ts">
import { Input } from '@universe-ui/vue'
import { ref } from 'vue'

const design = ref('')
const email = ref('')
const borderless = ref('')
</script>

<template>
  <div class="ud-demo-col" style="width: 100%; max-width: 360px">
    <Input v-model="design" variant="underline" label="下划线输入框" placeholder="请输入名称" />
    <Input v-model="email" variant="underline" label="下划线输入框" placeholder="请输入邮箱" />
    <Input v-model="borderless" variant="borderless" label="无边界输入框" placeholder="请输入邮箱" />
  </div>
</template>
