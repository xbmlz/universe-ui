<script setup lang="ts">
import { Button, Form, FormItem, Input, InputArea, Select } from '@universe-ui/vue'
import { reactive, ref } from 'vue'
import { departments, formRules } from './rules'

const form = reactive({
  name: '',
  email: '',
  department: '',
  notes: '',
})
const submitted = ref(false)

function onSubmit() {
  submitted.value = true
}
</script>

<template>
  <div class="form-basic">
    <Form
      v-model="form"
      :rules="formRules"
      @submit="onSubmit"
    >
      <FormItem
        prop="name"
        label="姓名"
        help="用于展示在个人资料和团队成员列表。"
      >
        <Input
          v-model="form.name"
          placeholder="请输入姓名"
          clearable
        />
      </FormItem>
      <FormItem
        prop="email"
        label="邮箱"
        info="邮箱仅用于接收系统通知，不会公开展示。"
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
          clearable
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
    <p
      v-if="submitted"
      class="form-basic__success"
    >
      表单已提交。
    </p>
  </div>
</template>

<style scoped>
.form-basic {
  box-sizing: border-box;
  width: 100%;
}

.form-basic :deep(.ud-form) {
  max-width: 520px;
}

.form-basic__success {
  margin: 12px 0 0;
  color: var(--ud-color-success-text);
  font-size: var(--ud-font-size-body-sm);
}
</style>
