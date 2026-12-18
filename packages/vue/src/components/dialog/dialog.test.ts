// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Dialog from './Dialog.vue'

// jsdom has no ResizeObserver; Dialog only uses it to re-measure its body.
vi.stubGlobal('ResizeObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
})

afterEach(() => {
  document.body.innerHTML = ''
})

function mountDialog(props: Record<string, unknown> = {}) {
  return mount(Dialog, {
    props: {
      open: true,
      title: '提示',
      ...props,
    },
    slots: {
      default: '<p class="dialog-content">内容</p>',
    },
  })
}

describe('dialog', () => {
  it('renders the dialog only when open', async () => {
    const wrapper = mountDialog({ open: false })
    await nextTick()
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()

    await wrapper.setProps({ open: true })
    await nextTick()
    await nextTick()
    expect(document.body.querySelector('[role="dialog"]')).toBeTruthy()
    expect(document.body.querySelector('.dialog-content')?.textContent).toBe('内容')
  })

  it('requests close when the close button is clicked', async () => {
    const wrapper = mountDialog()
    await nextTick()
    await nextTick()
    const close = document.body.querySelector<HTMLButtonElement>('.ud-dialog__close')
    expect(close).toBeTruthy()
    close!.click()
    await nextTick()
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
  })
})
