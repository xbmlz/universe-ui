import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [
    vue(),
  ],
  test: {
    environment: 'node',
    include: ['packages/vue/src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['packages/vue/src/**/*.{ts,vue}'],
      exclude: ['packages/vue/src/**/*.test.ts', 'packages/vue/src/**/*.d.ts'],
    },
  },
})
