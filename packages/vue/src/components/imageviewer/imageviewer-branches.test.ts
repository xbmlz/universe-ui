// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import ImageViewer from './ImageViewer.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

async function mountViewer(props: Record<string, unknown> = {}) {
  const wrapper = mount(ImageViewer, {
    props: {
      modelValue: true,
      images: ['/a.png', '/b.png'],
      ...props,
    },
    attachTo: document.body,
  })
  mounted.push(wrapper)
  await nextTick()
  await nextTick()
  return wrapper
}

function viewerRoot() {
  return document.body.querySelector<HTMLElement>('.ud-imageviewer')!
}

function toolbarButton(pattern: RegExp) {
  return Array.from(document.body.querySelectorAll<HTMLButtonElement>('.ud-imageviewer__toolbar button'))
    .find(button => pattern.test(button.getAttribute('aria-label') ?? ''))
}

describe('image viewer branches', () => {
  it('returns to 1:1 from fitted state and ignores non-pannable presses', async () => {
    await mountViewer()
    const fit = document.body.querySelector<HTMLButtonElement>('.ud-imageviewer__fit')!
    fit.click()
    await nextTick()
    expect(fit.textContent).toBe('Fit to window')

    const stage = document.body.querySelector<HTMLElement>('.ud-imageviewer__stage')!
    const image = document.body.querySelector<HTMLImageElement>('.ud-imageviewer__image')!
    stage.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      button: 0,
      clientX: 10,
      clientY: 10,
    }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 30, clientY: 25 }))
    expect(image.style.transform).toContain('translate(0px')

    toolbarButton(/zoom in/i)!.click()
    await nextTick()
    stage.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      button: 2,
      clientX: 10,
      clientY: 10,
    }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 30, clientY: 25 }))
    expect(image.style.transform).toContain('translate(0px')
  })

  it('closes the mask after a tiny drag and suppresses it after a real drag', async () => {
    const wrapper = await mountViewer({ mode: 'dialog' })
    const header = document.body.querySelector<HTMLElement>('.ud-imageviewer__header')!
    header.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      button: 0,
      clientX: 100,
      clientY: 100,
    }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 101, clientY: 100 }))
    window.dispatchEvent(new PointerEvent('pointerup'))
    viewerRoot().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])

    const second = await mountViewer({ mode: 'dialog' })
    const nextHeader = document.body.querySelector<HTMLElement>('.ud-imageviewer__header')!
    nextHeader.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      button: 0,
      clientX: 100,
      clientY: 100,
    }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 140, clientY: 80 }))
    window.dispatchEvent(new PointerEvent('pointerup'))
    viewerRoot().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(second.emitted('update:modelValue')).toBeUndefined()
    await new Promise(resolve => setTimeout(resolve, 0))
    viewerRoot().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(second.emitted('update:modelValue')?.at(-1)).toEqual([false])
  })

  it('ignores non-primary header presses and presses on header buttons', async () => {
    await mountViewer({ mode: 'dialog' })
    const header = document.body.querySelector<HTMLElement>('.ud-imageviewer__header')!
    header.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      button: 2,
      clientX: 100,
      clientY: 100,
    }))
    expect(header.classList.contains('is-dragging')).toBe(false)

    document.body.querySelector<HTMLElement>('.ud-imageviewer__header-close')!
      .dispatchEvent(new PointerEvent('pointerdown', {
        bubbles: true,
        button: 0,
        clientX: 100,
        clientY: 100,
      }))
    expect(header.classList.contains('is-dragging')).toBe(false)
  })

  it('ignores next on the last image with a custom hasNext and downloads without src or alt', async () => {
    const wrapper = await mountViewer({ index: 1, hasNext: false, total: 0 })
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
    await nextTick()
    expect(wrapper.emitted('update:index')).toBeUndefined()
    mounted.pop()?.unmount()

    const anchorClick = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const empty = await mountViewer({ images: [], total: 0 })
    toolbarButton(/download/i)!.click()
    expect(anchorClick).not.toHaveBeenCalled()
    empty.unmount()

    await mountViewer({
      images: [
        { src: '/x.png' },
      ],
    })
    toolbarButton(/download/i)!.click()
    expect(anchorClick).toHaveBeenCalledTimes(1)
  })

  it('ignores keys and wheels while hidden and zooms out with a negative wheel', async () => {
    await mountViewer({ modelValue: false })
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, ctrlKey: true }))
    await nextTick()
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()
    mounted.pop()?.unmount()

    await mountViewer()
    const image = document.body.querySelector<HTMLImageElement>('.ud-imageviewer__image')!
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, ctrlKey: true, cancelable: true }))
    await nextTick()
    expect(image.style.transform).toContain('scale(0.909')
  })

  it('resets the dialog offset when mode/size change and only re-fits while visible', async () => {
    const wrapper = await mountViewer({ mode: 'dialog' })
    const panel = document.body.querySelector<HTMLElement>('.ud-imageviewer__panel')!
    const header = document.body.querySelector<HTMLElement>('.ud-imageviewer__header')!
    header.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      button: 0,
      clientX: 100,
      clientY: 100,
    }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 140, clientY: 80 }))
    window.dispatchEvent(new PointerEvent('pointerup'))
    await nextTick()
    expect(panel.style.transform).toBe('translate(40px, -20px)')

    await wrapper.setProps({ width: 800 })
    await nextTick()
    expect(panel.style.transform).toMatch(/^translate\(0px(?:, 0px)?\)$/)

    await wrapper.setProps({ modelValue: false })
    await nextTick()
    await wrapper.setProps({ height: 500 })
    await nextTick()
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()
  })

  it('closes from overlay panel and stage self clicks but not in dialog mode', async () => {
    const wrapper = await mountViewer({ mode: 'overlay' })
    const panel = document.body.querySelector<HTMLElement>('.ud-imageviewer__panel')!
    panel.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
    wrapper.unmount()

    const stageWrapper = await mountViewer({ mode: 'overlay' })
    const stage = document.body.querySelector<HTMLElement>('.ud-imageviewer__stage')!
    stage.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(stageWrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
    stageWrapper.unmount()

    const dialog = await mountViewer({ mode: 'dialog' })
    const dialogPanel = document.body.querySelector<HTMLElement>('.ud-imageviewer__panel')!
    dialogPanel.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(dialog.emitted('update:modelValue')).toBeUndefined()
  })
})
