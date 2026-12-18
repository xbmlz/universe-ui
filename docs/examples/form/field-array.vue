<script setup lang="ts">
import { Button, Form, FormItem, FormList, Input } from '@universe-ui/vue'
import { reactive } from 'vue'

const form = reactive({
  experiences: [
    { company: '宇宙科技', role: '前端工程师' },
  ],
})
</script>

<template>
  <div class="form-field-array">
    <Form v-model="form">
      <FormItem
        prop="experiences"
        label="工作经历"
        help="可添加多段经历，每段单独删除。"
      >
        <FormList
          v-model="form.experiences"
          add-text="添加工作经历"
        >
          <template #default="{ item }">
            <FormItem label="公司">
              <Input
                v-model="item.company"
                placeholder="请输入公司名称"
              />
            </FormItem>
            <FormItem label="职位">
              <Input
                v-model="item.role"
                placeholder="请输入职位"
              />
            </FormItem>
          </template>
        </FormList>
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
    <p class="form-field-array__value">
      当前 {{ form.experiences.length }} 段经历。
    </p>
  </div>
</template>

<style scoped>
.form-field-array {
  box-sizing: border-box;
  width: 100%;
}

.form-field-array :deep(.ud-form) {
  max-width: 520px;
}

.form-field-array :deep(.ud-form-list__fields .ud-form-item) {
  flex: 1;
  min-width: 180px;
}

.form-field-array__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
