<script setup lang="ts">
import { Button, Form, FormItem, Input } from '@universe-ui/vue'
import { computed, reactive, ref } from 'vue'
import { formRules } from './rules'

const formRef = ref<InstanceType<typeof Form> | null>(null)
const form = reactive({
  name: '林安',
  email: '',
})
const touchedList = computed(() => Array.from(formRef.value?.touched ?? []))
</script>

<template>
  <div class="form-reset">
    <Form
      ref="formRef"
      v-model="form"
      :rules="formRules"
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
      <template #actions>
        <Button
          type="primary"
          html-type="submit"
        >
          提交
        </Button>
        <Button @click="formRef?.resetFields()">
          重置
        </Button>
      </template>
    </Form>
    <p class="form-reset__state">
      dirty：{{ formRef?.dirty ? '是' : '否' }}；touched：{{ touchedList.length ? touchedList.join('、') : '无' }}
    </p>
  </div>
</template>

<style scoped>
.form-reset {
  box-sizing: border-box;
  width: 100%;
}

.form-reset :deep(.ud-form) {
  max-width: 520px;
}

.form-reset__state {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
