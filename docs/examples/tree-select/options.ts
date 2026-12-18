export const treeOptions = [
  {
    value: 'product',
    label: '产品部',
    children: [
      {
        value: 'design',
        label: '设计组',
        children: [
          { value: 'ux', label: '交互设计' },
          { value: 'ui', label: '视觉设计' },
        ],
      },
      {
        value: 'pm',
        label: '产品组',
        children: [
          { value: 'growth', label: '增长产品' },
          { value: 'platform', label: '平台产品' },
        ],
      },
    ],
  },
  {
    value: 'tech',
    label: '技术部',
    children: [
      {
        value: 'frontend',
        label: '前端组',
        children: [
          { value: 'web', label: 'Web 前端' },
          { value: 'infra', label: '基础架构' },
        ],
      },
      {
        value: 'backend',
        label: '后端组',
        children: [
          { value: 'service', label: '服务端' },
          { value: 'data', label: '数据平台' },
        ],
      },
    ],
  },
  {
    value: 'ops',
    label: '运营部',
    children: [
      { value: 'content', label: '内容运营' },
      { value: 'community', label: '社区运营' },
    ],
  },
]
