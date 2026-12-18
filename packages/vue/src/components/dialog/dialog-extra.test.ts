// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Dialog from './Dialog.vue'

vi.stubGlobal('ResizeObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
})

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

function mountDialog(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Dialog, {
    props: { open: true, title: '提示', ...props },
    slots: { default: '<p class="dialog-content">内容</p>', ...slots },
  })
  mounted.push(wrapper)
  return wrapper
}

async function settle() {
  await nextTick()
  await nextTick()
}

function bodyButton(text: string) {
  return [
    ...document.body.querySelectorAll<HTMLButtonElement>('.ud-dialog__actions button'),
  ]
    .find(button => button.textContent?.trim() === text)
}

describe('dialog extras', () => {
  it('closes on Escape, mask and cancel, but honours mask/keyboard flags', async () => {
    const wrapper = mountDialog()
    await settle()
    const root = document.body.querySelector<HTMLElement>('[role="dialog"]')!
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
    expect(wrapper.emitted('close')?.at(-1)).toEqual(['esc'])
    wrapper.unmount()

    const mask = mountDialog()
    await settle()
    document.body.querySelector<HTMLElement>('.ud-dialog-mask')!.click()
    await nextTick()
    expect(mask.emitted('close')?.at(-1)).toEqual(['mask'])
    mask.unmount()

    const flags = mountDialog({ maskClosable: false, keyboard: false })
    await settle()
    document.body.querySelector<HTMLElement>('.ud-dialog-mask')!.click()
    document.body.querySelector<HTMLElement>('[role="dialog"]')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(flags.emitted('update:open')).toBeUndefined()
  })

  it('emits cancel and ok, and closures respect beforeOk', async () => {
    const wrapper = mountDialog({ cancelText: '取消', okText: '确定' })
    await settle()
    bodyButton('取消')!.click()
    await nextTick()
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(wrapper.emitted('close')?.at(-1)).toEqual(['cancel'])
    wrapper.unmount()

    const blocked = mountDialog({
      okText: '确定',
      beforeOk: () => false,
    })
    await settle()
    bodyButton('确定')!.click()
    await flushPromises()
    expect(blocked.emitted('ok')).toHaveLength(1)
    expect(blocked.emitted('update:open')).toBeUndefined()
    blocked.unmount()

    let resolve: (value: boolean) => void = () => {}
    const asyncBlocked = mountDialog({
      okText: '确定',
      beforeOk: () => new Promise<boolean>((done) => {
        resolve = done
      }),
    })
    await settle()
    bodyButton('确定')!.click()
    await flushPromises()
    expect(asyncBlocked.emitted('update:open')).toBeUndefined()
    resolve(true)
    await flushPromises()
    expect(asyncBlocked.emitted('update:open')?.at(-1)).toEqual([false])
  })

  it('supports icon, description, vertical footer and footer-extra', async () => {
    const wrapper = mountDialog(
      {
        type: 'warning',
        description: '说明',
        okText: '好',
        footerDirection: 'vertical',
      },
      { 'footer-extra': '<span class="extra">附加</span>' },
    )
    await settle()
    expect(document.body.querySelector('.ud-dialog__icon--warning')).toBeTruthy()
    expect(document.body.querySelector('.ud-dialog__description')?.textContent).toBe('说明')
    expect(document.body.querySelector('.ud-dialog__footer--vertical')).toBeTruthy()
    expect(document.body.querySelector('.extra')?.textContent).toBe('附加')
  })

  it('applies width, top and adaptive panel styles', async () => {
    const wrapper = mountDialog({
      top: 20,
      width: 480,
      minWidth: 240,
      maxWidth: 600,
    })
    await settle()
    const root = document.body.querySelector<HTMLElement>('[role="dialog"]')!
    const panel = document.body.querySelector<HTMLElement>('.ud-dialog')!
    expect(root.style.getPropertyValue('--ud-dialog-top')).toBe('20px')
    expect(panel.style.getPropertyValue('--ud-dialog-width')).toBe('480px')
    expect(panel.style.maxWidth).toBe('min(600px, 100%)')
    wrapper.unmount()

    const adaptive = mountDialog({ adaptive: true, adaptiveGap: 180 })
    await settle()
    expect(document.body.querySelector<HTMLElement>('.ud-dialog')!.style.getPropertyValue('--ud-dialog-width'))
      .toContain('calc(100vw - 180px - 180px)')
  })

  it('hides the close button and switches to level two in place', async () => {
    const wrapper = mountDialog({ closable: false })
    await settle()
    expect(document.body.querySelector('.ud-dialog__close')).toBeNull()
    await wrapper.setProps({ level: 2 })
    await settle()
    expect(document.body.querySelector('.ud-dialog--level-2')).toBeTruthy()
  })
})
