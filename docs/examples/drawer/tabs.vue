<script setup lang="ts">
import { ref } from 'vue'
import { Button, Drawer, Tab, Tabs } from '@universe-ui/vue'

const open = ref(false)
const tab = ref('overview')
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open = true">
      带头部 Tabs 的抽屉
    </Button>
    <Drawer
      v-model:open="open"
      size="md"
      title="项目设置"
      description="标题区下方可放 Tabs，间距 16px。"
      cancel-text="取消"
      ok-text="保存"
    >
      <template #tabs>
        <Tabs
          v-model="tab"
          divider
        >
          <Tab value="overview">
            概览
          </Tab>
          <Tab value="members">
            成员
          </Tab>
          <Tab value="permissions">
            权限
          </Tab>
        </Tabs>
      </template>
      <p
        v-if="tab === 'overview'"
        class="drawer-tabs__text"
      >
        项目概览：当前版本为 v1.4，最近一次更新在今天。
      </p>
      <p
        v-else-if="tab === 'members'"
        class="drawer-tabs__text"
      >
        成员：共 8 人，其中 3 位为管理员。
      </p>
      <p
        v-else
        class="drawer-tabs__text"
      >
        权限：仅管理员可以修改分享范围。
      </p>
    </Drawer>
  </div>
</template>

<style scoped>
.drawer-tabs__text {
  margin: 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
}
</style>
