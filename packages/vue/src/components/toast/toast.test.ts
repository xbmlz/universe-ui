// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { entries } from './store'
import { toast } from './toast'

afterEach(() => {
  entries.splice(0, entries.length)
  document.body.innerHTML = ''
})

describe('toast api', () => {
  it('mounts a host and shows the message, then closes it', async () => {
    const handle = toast.success('保存成功')
    await nextTick()
    await nextTick()
    expect(document.body.textContent).toContain('保存成功')

    handle.close()
    // The host wraps its items in a TransitionGroup, so removal waits for the leave transition.
    await vi.waitFor(() => {
      expect(document.body.textContent).not.toContain('保存成功')
    })
  })
})
