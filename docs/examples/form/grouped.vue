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
  <div class="form-grouped">
    <Form
      v-model="form"
      :rules="formRules"
      :columns="2"
    >
      <div class="form-grouped__section">基本信息</div>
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
      <div class="form-grouped__section">组织信息</div>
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
  </div>
</template>

<style scoped>
.form-grouped {
  box-sizing: border-box;
  width: 100%;
}

.form-grouped :deep(.ud-form) {
  max-width: 760px;
}

.form-grouped__section {
  grid-column: 1 / -1;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--ud-color-border);
  color: var(--ud-color-text);
  font-size: var(--ud-font-size-h4);
  font-weight: var(--ud-font-weight-medium);
  line-height: var(--ud-line-h4);
}
</style>
