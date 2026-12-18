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
  <div class="form-horizontal">
    <Form
      v-model="form"
      :rules="formRules"
      layout="horizontal"
      :columns="2"
      size="sm"
      gap="compact"
      :label-width="96"
      @submit="onSubmit"
    >
      <FormItem
        prop="name"
        label="姓名"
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
        :span="2"
      >
        <InputArea
          v-model="form.notes"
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
      class="form-horizontal__success"
    >
      表单已提交。
    </p>
  </div>
</template>

<style scoped>
.form-horizontal {
  box-sizing: border-box;
  width: 100%;
}

.form-horizontal :deep(.ud-form) {
  max-width: 760px;
}

.form-horizontal__success {
  margin: 12px 0 0;
  color: var(--ud-color-success-text);
  font-size: var(--ud-font-size-body-sm);
}
</style>
