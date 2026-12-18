import type { FormRules } from '@universe-ui/vue'

export const departments = [
  { value: 'design', label: '设计部' },
  { value: 'engineering', label: '研发部' },
  { value: 'product', label: '产品部' },
  { value: 'operations', label: '运营部' },
]

export const formRules: FormRules = {
  name: [
    { required: true, message: '请输入姓名' },
  ],
  email: [
    { required: true, message: '请输入邮箱' },
    { pattern: /^[\w.-]+@[\w.-]+\.\w+$/, message: '请输入有效邮箱' },
  ],
  department: [
    { required: true, message: '请选择部门' },
  ],
  notes: [
    { max: 200, message: '最多 200 个字符' },
  ],
}
