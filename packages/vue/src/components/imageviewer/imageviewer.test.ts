// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import ImageViewer from './ImageViewer.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  for (const wrapper of mounted.splice(0))
    wrapper.unmount()
  document.body.innerHTML = ''
})

function mountViewer(props: Record<string, unknown> = {}) {
  const wrapper = mount(ImageViewer, {
    props: {
      images: ['/a.png', '/b.png'],
      ...props,
    },
  })
  mounted.push(wrapper)
  return wrapper
}

describe('image viewer', () => {
  it('renders the dialog only when visible', async () => {
    const wrapper = mountViewer({ modelValue: false })
    await nextTick()
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()

    await wrapper.setProps({ modelValue: true })
    await nextTick()
    await nextTick()
    expect(document.body.querySelector('[role="dialog"]')).toBeTruthy()
    expect(document.body.querySelector('.ud-imageviewer')).toBeTruthy()
  })

  it('requests closing from the dialog header button', async () => {
    const wrapper = mountViewer({ modelValue: true, mode: 'dialog' })
    await nextTick()
    await nextTick()
    const close = document.body.querySelector<HTMLButtonElement>('.ud-imageviewer__header-close')
    expect(close).toBeTruthy()
    close!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
  })

  it('omits the header close button in overlay mode', async () => {
    mountViewer({ modelValue: true, mode: 'overlay' })
    await nextTick()
    await nextTick()
    expect(document.body.querySelector('.ud-imageviewer__header-close')).toBeNull()
  })

  it('closes on Escape', async () => {
    const wrapper = mountViewer({ modelValue: true })
    await nextTick()
    await nextTick()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
  })

  it('moves to the next image with the right arrow', async () => {
    const wrapper = mountViewer({ modelValue: true })
    await nextTick()
    await nextTick()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
    await nextTick()
    expect(wrapper.emitted('update:index')?.at(-1)).toEqual([1])
  })

  it('stays on the first image with the left arrow', async () => {
    const wrapper = mountViewer({ modelValue: true })
    await nextTick()
    await nextTick()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }))
    await nextTick()
    expect(wrapper.emitted('update:index')).toBeUndefined()
  })
})
