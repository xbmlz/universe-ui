<script setup lang="ts">
import type { FormRules } from '@universe-ui/vue'
import { Button, Form, FormItem, Input } from '@universe-ui/vue'
import { reactive, ref } from 'vue'

const rules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: ['blur', 'submit'] },
    { min: 6, message: '用户名至少 6 个字符', trigger: 'input' },
    {
      trigger: 'input',
      validator: (_rule, value) => value === 'admin' ? '该用户名已被占用' : true,
    },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: ['blur', 'submit'] },
    { min: 8, message: '密码至少 8 个字符', trigger: 'input' },
  ],
}

const form = reactive({
  username: '',
  password: '',
})
const submitted = ref(false)

function onSubmit() {
  submitted.value = true
}
</script>

<template>
  <div class="form-validation">
    <Form
      v-model="form"
      :rules="rules"
      validate-trigger="input"
      gap="compact"
      @submit="onSubmit"
    >
      <FormItem
        prop="username"
        label="用户名"
        help="停止输入 500ms 后校验；admin 会被自定义规则拦截。"
      >
        <Input
          v-model="form.username"
          placeholder="至少 6 个字符"
        />
      </FormItem>
      <FormItem
        prop="password"
        label="密码"
      >
        <Input
          v-model="form.password"
          type="password"
          placeholder="至少 8 个字符"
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
    <p
      v-if="submitted"
      class="form-validation__success"
    >
      表单已提交。
    </p>
  </div>
</template>

<style scoped>
.form-validation {
  box-sizing: border-box;
  width: 100%;
}

.form-validation :deep(.ud-form) {
  max-width: 400px;
}

.form-validation__success {
  margin: 12px 0 0;
  color: var(--ud-color-success-text);
  font-size: var(--ud-font-size-body-sm);
}
</style>
