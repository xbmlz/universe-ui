// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { config, entries } from './store'
import { toast } from './toast'

beforeEach(() => {
  entries.splice(0, entries.length)
  config.value = {
    max: 2,
    top: 32,
    container: null,
  }
})

afterEach(() => {
  entries.splice(0, entries.length)
  config.value = {
    max: 2,
    top: 32,
    container: null,
  }
  document.body.innerHTML = ''
  vi.useRealTimers()
})

describe('toast api branches', () => {
  it('creates every shortcut type, reuses the host and merges config', async () => {
    vi.useFakeTimers()
    config.value = { ...config.value, max: 10 }
    const shortcuts = [
      ['info', toast.info],
      ['success', toast.success],
      ['error', toast.error],
      ['warning', toast.warning],
      ['loading', toast.loading],
    ] as const
    for (const [type, shortcut] of shortcuts)
      shortcut(`${type} 消息`, { duration: 0 })
    await nextTick()
    expect(document.body.querySelectorAll('.ud-toast-host, .ud-toast').length).toBeGreaterThan(0)
    expect(entries.map(entry => entry.type)).toEqual([
      'info',
      'success',
      'error',
      'warning',
      'loading',
    ])
    expect(entries.map(entry => entry.content)).toEqual([
      'info 消息',
      'success 消息',
      'error 消息',
      'warning 消息',
      'loading 消息',
    ])

    toast.config({ max: 2, top: 20 })
    expect(config.value.max).toBe(2)
    expect(config.value.top).toBe(20)
  })

  it('updates and closes a handle', () => {
    const handle = toast.show({ content: '一', type: 'info', duration: 0 })
    expect(entries).toHaveLength(1)
    handle.update({ content: '二' })
    expect(entries[0]!.content).toBe('二')
    handle.close()
    expect(entries).toHaveLength(0)
  })
})
