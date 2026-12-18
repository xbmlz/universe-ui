<script setup lang="ts">
import { Button, Form, FormItem, Input } from '@universe-ui/vue'
import { reactive } from 'vue'

const rules = {
  name: [{ required: true, message: '请输入姓名' }],
  email: [{ required: true, message: '请输入邮箱' }],
}
const form = reactive({
  name: '',
  email: '',
})
</script>

<template>
  <div class="form-reserve-message">
    <Form
      v-model="form"
      :rules="rules"
    >
      <FormItem
        prop="name"
        label="姓名"
        reserve-message
      >
        <Input
          v-model="form.name"
          placeholder="请输入姓名"
        />
      </FormItem>
      <FormItem
        prop="email"
        label="邮箱"
        reserve-message
      >
        <Input
          v-model="form.email"
          placeholder="name@company.com"
        />
      </FormItem>
      <template #actions>
        <Button
          type="primary"
          html-type="submit"
        >
          提交
        </Button>
      </template>
    </Form>
  </div>
</template>

<style scoped>
.form-reserve-message {
  box-sizing: border-box;
  width: 100%;
}

.form-reserve-message :deep(.ud-form) {
  max-width: 520px;
}
</style>
