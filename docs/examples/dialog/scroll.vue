<script setup lang="ts">
import { ref } from 'vue'
import { Button, Dialog } from '@universe-ui/vue'

const open = ref(false)

const PARAGRAPHS = [
  '本服务条款适用于你使用 Universe UI 的全部功能。使用前请完整阅读，确认后再继续。',
  '账号与数据：你对自己账号下的内容负责，并应妥善保管登录凭证。',
  '内容规范：不得上传违法、侵权或危害他人安全的内容。',
  '服务变更：功能可能随版本迭代调整，重要变更会提前通知。',
  '隐私保护：仅收集提供服务所必需的信息，并按隐私政策处理。',
  '第三方服务：部分能力依赖第三方，请同时遵守其条款。',
  '免责声明：因不可抗力导致的服务中断不承担责任。',
  '终止：若严重违反条款，我们可暂停或终止服务。',
  '争议解决：条款适用服务提供地的法律。',
  '条款更新：更新后的条款自公布之日起生效。',
]
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open = true">
      超长内容
    </Button>
    <Dialog
      v-model:open="open"
      title="服务条款"
      :max-height="360"
      cancel-text="取消"
      ok-text="同意"
      ok-type="primary"
    >
      <p
        v-for="(text, index) in PARAGRAPHS"
        :key="text"
        class="dialog-scroll__paragraph"
      >
        {{ index + 1 }}. {{ text }}
      </p>
    </Dialog>
  </div>
</template>

<style scoped>
.dialog-scroll__paragraph {
  margin: 0 0 12px;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
}

.dialog-scroll__paragraph:last-child {
  margin-bottom: 0;
}
</style>
