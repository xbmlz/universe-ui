<script setup lang="ts">
import { Button, Form, FormItem, Input, InputArea, Select } from '@universe-ui/vue'
import { reactive } from 'vue'
import { departments, formRules } from './rules'

const form = reactive({
  name: '',
  email: '',
  department: '',
  notes: '',
})
</script>

<template>
  <div class="form-scroll-to-error">
    <Form
      v-model="form"
      :rules="formRules"
      scroll-to-error
    >
      <FormItem
        prop="name"
        label="姓名"
        help="用于展示在个人资料和团队成员列表。"
      >
        <Input
          v-model="form.name"
          placeholder="请输入姓名"
        />
      </FormItem>
      <FormItem
        prop="email"
        label="邮箱"
      >
        <Input
          v-model="form.email"
          placeholder="name@company.com"
        />
      </FormItem>
      <FormItem
        prop="department"
        label="所属部门"
      >
        <Select
          v-model="form.department"
          :options="departments"
          placeholder="请选择部门"
        />
      </FormItem>
      <FormItem
        prop="notes"
        label="备注"
        help="选填，最多 200 个字符。"
      >
        <InputArea
          v-model="form.notes"
          :autosize="false"
          :maxlength="200"
          placeholder="补充说明"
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
.form-scroll-to-error {
  box-sizing: border-box;
  width: 100%;
}

.form-scroll-to-error :deep(.ud-form) {
  max-width: 520px;
}
</style>
