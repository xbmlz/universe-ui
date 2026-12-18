<script setup lang="ts">
import { Button, Form, FormItem, Input, Select } from '@universe-ui/vue'
import { reactive } from 'vue'
import { departments } from './rules'

const form = reactive({
  name: '林安',
  department: 'rd',
})
</script>

<template>
  <div class="form-disabled">
    <Form
      v-model="form"
      disabled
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
        prop="note"
        label="备注"
        help="表单级 disabled 会传递给内部控件；控件自身设置的 disabled 优先。"
      >
        <Input
          placeholder="只读展示"
          disabled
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
.form-disabled {
  box-sizing: border-box;
  width: 100%;
}

.form-disabled :deep(.ud-form) {
  max-width: 520px;
}
</style>
