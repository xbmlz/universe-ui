<script setup lang="ts">
import { ScrollBar } from '@universe-ui/vue'

const columns = ['模块', '负责人', '状态', '更新时间']
const rows = Array.from({ length: 12 }, (_, index) => [
  `服务模块 ${index + 1}`,
  ['林舟', '周禾', '陈屿', '许宁'][index % 4],
  index % 3 === 0 ? '进行中' : index % 3 === 1 ? '已发布' : '待评审',
  `03-${String((index % 9) + 1).padStart(2, '0')}`,
])
</script>

<template>
  <ScrollBar
    axis="both"
    always
    class="scroll-both"
  >
    <table class="scroll-both__table">
      <thead>
        <tr>
          <th
            v-for="column in columns"
            :key="column"
          >
            {{ column }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in rows"
          :key="row[0]"
        >
          <td
            v-for="cell in row"
            :key="cell"
          >
            {{ cell }}
          </td>
        </tr>
      </tbody>
    </table>
  </ScrollBar>
</template>

<style scoped>
.scroll-both {
  height: 240px;
  border: 1px solid var(--ud-color-border);
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-surface);
}

.scroll-both__table {
  width: 760px;
  border-collapse: separate;
  border-spacing: 0;
  color: var(--ud-color-text);
  font-size: var(--ud-font-size-body-sm);
}

.scroll-both__table th,
.scroll-both__table td {
  min-width: 180px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--ud-color-border-card);
  text-align: left;
  white-space: nowrap;
}

.scroll-both__table th {
  position: sticky;
  top: 0;
  background: var(--ud-color-bg-1);
  color: var(--ud-color-text-secondary);
  font-weight: 500;
}
</style>
