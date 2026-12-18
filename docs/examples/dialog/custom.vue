<script setup lang="ts">
import { ref } from 'vue'
import { Button, Checkbox, Dialog, Radio, RadioGroup } from '@universe-ui/vue'

const open = ref(false)
const visibility = ref('team')
const notify = ref(true)
</script>

<template>
  <div class="ud-demo-row">
    <Button
      type="primary"
      @click="open = true"
    >
      分享设置
    </Button>
    <Dialog
      v-model:open="open"
      size="md"
      title="分享设置"
      description="调整可见范围后立即生效。"
      ok-text="保存"
    >
      <div class="dialog-custom">
        <span class="dialog-custom__label">可见范围</span>
        <RadioGroup
          v-model="visibility"
          direction="horizontal"
        >
          <Radio value="team">
            团队内
          </Radio>
          <Radio value="public">
            互联网可见
          </Radio>
        </RadioGroup>
      </div>
      <template #footer-extra>
        <Checkbox v-model="notify">
          保存后通知协作者
        </Checkbox>
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.dialog-custom {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dialog-custom__label {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
