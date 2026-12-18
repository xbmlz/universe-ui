// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import ImageViewer from './ImageViewer.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

async function mountViewer(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(ImageViewer, {
    props: {
      modelValue: true,
      images: ['/a.png', '/b.png'],
      ...props,
    },
    slots,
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

describe('image viewer extras', () => {
  it('zooms, fits and rotates the image from the toolbar', async () => {
    await mountViewer()
    const style = () => (document.body.querySelector<HTMLElement>('.ud-imageviewer__image')!).style.transform
    const fit = document.body.querySelector<HTMLButtonElement>('.ud-imageviewer__fit')!
    expect(fit.textContent).toBe('1:1')
    toolbarButton(/zoom in/i)!.click()
    await nextTick()
    expect(style()).toContain('scale(1.1)')
    toolbarButton(/zoom in/i)!.click()
    await nextTick()
    expect(style()).toContain('scale(1.21)')
    toolbarButton(/zoom out/i)!.click()
    await nextTick()
    expect(style()).toContain('scale(1.1)')

    expect(fit.textContent).toBe('Fit to window')
    fit.click()
    await nextTick()
    expect(fit.textContent).toBe('1:1')

    toolbarButton(/rotate/i)!.click()
    await nextTick()
    expect(style()).toContain('rotate(-90deg)')
  })

  it('zooms with the up and down arrow keys and ctrl+wheel', async () => {
    await mountViewer()
    const style = () => (document.body.querySelector<HTMLElement>('.ud-imageviewer__image')!).style.transform
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }))
    await nextTick()
    expect(style()).toContain('scale(1.1)')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }))
    await nextTick()
    expect(style()).toContain('scale(1)')
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 }))
    await nextTick()
    expect(style()).toContain('scale(1)')
    const wheel = new WheelEvent('wheel', {
      deltaY: -100,
      ctrlKey: true,
      cancelable: true,
    })
    window.dispatchEvent(wheel)
    await nextTick()
    expect(wheel.defaultPrevented).toBe(true)
    expect(style()).toContain('scale(1.1)')
  })

  it('downloads the current image through an anchor', async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    await mountViewer({
      images: [
        { src: '/a.png', alt: 'A 图' },
        { src: '/b.png', alt: 'B 图' },
      ],
      index: 1,
    })
    toolbarButton(/download/i)!.click()
    expect(click).toHaveBeenCalledTimes(1)
  })

  it('hides rotate and download buttons when disabled and renders the actions slot', async () => {
    await mountViewer({
      rotate: false,
      downloadable: false,
    }, {
      actions: () => h('button', { class: 'custom-action' }, '自定义'),
    })
    expect(toolbarButton(/rotate/i)).toBeUndefined()
    expect(toolbarButton(/download/i)).toBeUndefined()
    expect(document.body.querySelector('.custom-action')).toBeTruthy()
  })

  it('closes from the overlay mask and the overlay close button', async () => {
    const wrapper = await mountViewer()
    viewerRoot().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])

    const second = await mountViewer()
    document.body.querySelector<HTMLButtonElement>('.ud-imageviewer__close')!.click()
    await nextTick()
    expect(second.emitted('update:modelValue')?.at(-1)).toEqual([false])
  })

  it('honours hasPrevious and hasNext and reports the supplied total', async () => {
    const wrapper = await mountViewer({
      index: 0,
      hasPrevious: true,
      hasNext: false,
      total: 10,
    })
    const count = document.body.querySelector('.ud-imageviewer__count')?.textContent?.replace(/\s/g, '')
    expect(count).toBe('1/10')
    toolbarButton(/next/i)!.click()
    expect(wrapper.emitted('update:index')).toBeUndefined()
    toolbarButton(/previous/i)!.click()
    await nextTick()
    expect(wrapper.emitted('update:index')?.at(-1)).toEqual([-1])
  })

  it('hides the count when total is null and shows a placeholder without images', async () => {
    await mountViewer({ total: null })
    expect(Array.from(document.body.querySelectorAll('.ud-imageviewer__count'))
      .some(count => count.textContent?.includes('/'))).toBe(false)

    mounted.pop()?.unmount()
    document.body.innerHTML = ''
    await mountViewer({ images: [], total: 0 })
    expect(document.body.querySelector('.ud-imageviewer__image')).toBeNull()
    const placeholder = document.body.querySelector('.ud-imageviewer__placeholder')
    expect(placeholder).toBeTruthy()
    expect(placeholder?.textContent?.trim().length).toBeGreaterThan(0)
  })

  it('fits the image into the stage on load and pans after zooming past fit', async () => {
    await mountViewer({
      images: [
        { src: '/big.png', alt: '大图' },
      ],
    })
    const stage = document.body.querySelector<HTMLElement>('.ud-imageviewer__stage')!
    Object.defineProperty(stage, 'clientWidth', { configurable: true, value: 50 })
    Object.defineProperty(stage, 'clientHeight', { configurable: true, value: 50 })
    const image = document.body.querySelector<HTMLImageElement>('.ud-imageviewer__image')!
    Object.defineProperty(image, 'naturalWidth', { configurable: true, value: 100 })
    Object.defineProperty(image, 'naturalHeight', { configurable: true, value: 100 })
    image.dispatchEvent(new Event('load'))
    await nextTick()
    expect(image.style.transform).toContain('scale(0.5)')

    toolbarButton(/zoom in/i)!.click()
    await nextTick()
    stage.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      button: 0,
      clientX: 10,
      clientY: 10,
    }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 30, clientY: 25 }))
    await nextTick()
    expect(image.style.transform).toContain('translate(20px, 15px)')
    window.dispatchEvent(new PointerEvent('pointerup'))
  })

  it('drags the dialog by its header and clamps the offset', async () => {
    await mountViewer({ mode: 'dialog' })
    const header = document.body.querySelector<HTMLElement>('.ud-imageviewer__header')!
    const panel = document.body.querySelector<HTMLElement>('.ud-imageviewer__panel')!
    header.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      button: 0,
      clientX: 100,
      clientY: 100,
    }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 140, clientY: 80 }))
    await nextTick()
    expect(panel.style.transform).toBe('translate(40px, -20px)')
    window.dispatchEvent(new PointerEvent('pointerup'))
    await new Promise(r => setTimeout(r, 0))
    expect(header.classList.contains('is-dragging')).toBe(false)
  })

  it('applies custom dialog width and height variables', async () => {
    await mountViewer({ mode: 'dialog', width: 900, height: 600 })
    const panel = document.body.querySelector<HTMLElement>('.ud-imageviewer__panel')!
    expect(panel.style.getPropertyValue('--ud-imageviewer-dialog-width')).toBe('900px')
    expect(panel.style.getPropertyValue('--ud-imageviewer-dialog-height')).toBe('600px')
  })
})
