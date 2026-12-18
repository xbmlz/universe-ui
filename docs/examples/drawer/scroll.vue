<script setup lang="ts">
import { ref } from 'vue'
import { Button, Drawer } from '@universe-ui/vue'

const open = ref(false)

const PARAGRAPHS = [
  '抽屉高度与窗口一致，内容超出时在内容区滚动。',
  '标题区吸顶，滚动时保持可见。',
  '操作区吸底，不随内容滚动。',
  '内容区与标题区的间距在滚动时为 0。',
  '有操作区时，内容区与操作区的间距同样为 0。',
  '无操作区时，内容区四边间距一致，Web 为 24px。',
  'PC 客户端间距为 20px，可用 --ud-drawer-padding 覆盖。',
  '标题建议不超过 20 个字符，辅助信息不超过一行。',
  '标题区文字按钮最多三个，超出收进「更多」。',
  '挤压型抽屉建议使用小尺寸。',
  '覆盖型抽屉用于筛选、表单与详情。',
  '模态抽屉忽略遮罩与 ESC。',
]
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open = true">
      超长内容
    </Button>
    <Drawer
      v-model:open="open"
      title="设计规范摘录"
      description="内容区滚动，标题区与操作区固定。"
      cancel-text="取消"
      ok-text="已读"
    >
      <p
        v-for="(text, index) in PARAGRAPHS"
        :key="text"
        class="drawer-scroll__paragraph"
      >
        {{ index + 1 }}. {{ text }}
      </p>
    </Drawer>
  </div>
</template>

<style scoped>
.drawer-scroll__paragraph {
  margin: 0 0 12px;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
}

.drawer-scroll__paragraph:last-child {
  margin-bottom: 0;
}
</style>
