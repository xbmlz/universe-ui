<script setup lang="ts">
import { Star } from '@icon-park/vue-next'
import { Notice } from '@universe-ui/vue'
</script>

<template>
  <Notice
    type="success"
    closable
    title="邀请已发送"
    :actions="[{ text: '再次邀请' }]"
  >
    <template #icon>
      <Star />
    </template>
    等待对方接受邀请，可在<a
      href="https://github.com/xbmlz/universe-ui"
      target="_blank"
      rel="noreferrer"
    >协作者列表</a>中查看状态。
  </Notice>
</template>
