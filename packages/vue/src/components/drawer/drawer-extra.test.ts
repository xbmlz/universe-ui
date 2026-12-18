// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Drawer from './Drawer.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

async function mountDrawer(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Drawer, {
    props: {
      open: true,
      title: '筛选',
      ...props,
    },
    slots: {
      default: '<p class="content">内容</p>',
      ...slots,
    },
    attachTo: document.body,
  })
  mounted.push(wrapper)
  await nextTick()
  await nextTick()
  return wrapper
}

function root() {
  return document.body.querySelector<HTMLElement>('.ud-drawer-root')
}

function footerButtons() {
  return Array.from(document.body.querySelectorAll<HTMLButtonElement>('.ud-drawer__footer button'))
}

function buttonByText(text: string) {
  return footerButtons().find(button => button.textContent?.trim() === text)
}

describe('drawer extras', () => {
  it('renders description, prefix, tag and tabs slots', async () => {
    await mountDrawer({
      description: '说明文字',
      headerSize: 'lg',
      width: 480,
      size: 'lg',
    }, {
      prefix: () => h('span', { class: 'prefix-slot' }, '头像'),
      tag: () => h('span', { class: 'tag-slot' }, '新'),
      tabs: () => h('div', { class: 'tabs-slot' }, '标签页'),
    })
    expect(root()!.getAttribute('aria-labelledby')).toBeTruthy()
    expect(root()!.getAttribute('aria-describedby')).toBeTruthy()
    expect(document.body.querySelector('.prefix-slot')?.textContent).toBe('头像')
    expect(document.body.querySelector('.tag-slot')?.textContent).toBe('新')
    expect(document.body.querySelector('.tabs-slot')?.textContent).toBe('标签页')
    expect(document.body.querySelector('.ud-drawer__description')?.textContent?.trim()).toBe('说明文字')
    const panel = document.body.querySelector<HTMLElement>('.ud-drawer')!
    expect(panel.classList.contains('ud-drawer--header-lg')).toBe(true)
    expect(panel.classList.contains('ud-drawer--avatar')).toBe(true)
    expect(panel.classList.contains('ud-drawer--tabs')).toBe(true)
    expect(panel.style.getPropertyValue('--ud-drawer-width')).toBe('480px')
  })

  it('emits ok and cancel with their close reasons', async () => {
    const wrapper = await mountDrawer({
      okText: '确定',
      cancelText: '取消',
    })
    buttonByText('取消')!.click()
    await nextTick()
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(wrapper.emitted('close')?.at(-1)).toEqual(['cancel'])
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])

    const second = await mountDrawer({
      okText: '确定',
      cancelText: '取消',
    })
    buttonByText('确定')!.click()
    await nextTick()
    expect(second.emitted('ok')).toHaveLength(1)
    expect(second.emitted('close')?.at(-1)).toEqual(['ok'])
  })

  it('keeps the drawer open when beforeOk returns false', async () => {
    let resolve: (value: boolean) => void = () => {}
    const beforeOk = vi.fn(() => new Promise<boolean>((done) => {
      resolve = done
    }))
    const wrapper = await mountDrawer({
      okText: '确定',
      beforeOk,
    })
    buttonByText('确定')!.click()
    await nextTick()
    expect(beforeOk).toHaveBeenCalledTimes(1)
    expect(wrapper.emitted('close')).toBeUndefined()
    resolve(false)
    await new Promise(r => setTimeout(r, 0))
    expect(wrapper.emitted('close')).toBeUndefined()
    expect(root()).toBeTruthy()
  })

  it('closes after beforeOk resolves true', async () => {
    const wrapper = await mountDrawer({
      okText: '确定',
      beforeOk: () => Promise.resolve(true),
    })
    buttonByText('确定')!.click()
    await new Promise(r => setTimeout(r, 0))
    await nextTick()
    expect(wrapper.emitted('close')?.at(-1)).toEqual(['ok'])
  })

  it('renders at most two header actions and moves the rest into a more menu', async () => {
    const onClick = vi.fn()
    const wrapper = await mountDrawer({
      actions: [
        { text: '分享', onClick },
        { text: '导出', onClick, disabled: true },
        { text: '复制' },
        { text: '删除', onClick },
      ],
    })
    const actions = Array.from(document.body.querySelectorAll<HTMLButtonElement>('.ud-drawer__action button'))
    expect(actions.length).toBeGreaterThanOrEqual(3)
    expect(actions[0]!.textContent).toContain('分享')
    expect(actions[1]!.textContent).toContain('导出')
    actions[0]!.click()
    expect(onClick).toHaveBeenCalledTimes(1)
    actions[1]!.click()
    expect(onClick).toHaveBeenCalledTimes(1)

    const dropdownRef = document.body.querySelector<HTMLElement>('.ud-drawer__actions .ud-dropdown-ref')!
    dropdownRef.click()
    await nextTick()
    await nextTick()
    const items = Array.from(document.body.querySelectorAll<HTMLElement>('.ud-dropdown__item'))
    expect(items.map(item => item.textContent?.trim())).toEqual(['复制', '删除'])
    items[1]!.click()
    await nextTick()
    expect(onClick).toHaveBeenCalledTimes(2)
    expect(wrapper.emitted('close')).toBeUndefined()
  })

  it('ignores mask clicks and Escape when modal, but still closes from the close button', async () => {
    const wrapper = await mountDrawer({ modal: true })
    document.body.querySelector<HTMLElement>('.ud-drawer-mask')!.click()
    await nextTick()
    expect(wrapper.emitted('close')).toBeUndefined()
    root()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('close')).toBeUndefined()

    document.body.querySelector<HTMLButtonElement>('.ud-drawer__close')!.click()
    await nextTick()
    expect(wrapper.emitted('close')?.at(-1)).toEqual(['close'])
  })

  it('hides the close button when closable is false', async () => {
    await mountDrawer({ closable: false })
    expect(document.body.querySelector('.ud-drawer__close')).toBeNull()
  })

  it('aligns footer buttons to the left and renders custom footer slots', async () => {
    const wrapper = await mountDrawer({
      okText: '确定',
      cancelText: '取消',
      footerAlign: 'left',
    })
    expect(document.body.querySelector('.ud-drawer__footer')!.classList.contains('ud-drawer__footer--left')).toBe(true)
    expect(footerButtons().map(button => button.textContent?.trim())).toEqual(['确定', '取消'])
    wrapper.unmount()
    const custom = await mountDrawer({}, {
      'footer': () => h('button', { class: 'custom-footer' }, '自定义'),
      'footer-extra': () => h('span', { class: 'footer-extra' }, '额外'),
    })
    expect(document.body.querySelector('.custom-footer')).toBeTruthy()
    expect(document.body.querySelector('.footer-extra')).toBeTruthy()
    expect(custom.emitted('close')).toBeUndefined()
  })

  it('switches between push and overlay modes when responsive and the viewport changes', async () => {
    const original = window.innerWidth
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: 1200,
    })
    try {
      const wrapper = mount(Drawer, {
        props: {
          open: true,
          title: '筛选',
          responsive: true,
        },
        slots: { default: '<p class="content">内容</p>' },
        attachTo: document.body,
      })
      mounted.push(wrapper)
      await nextTick()
      await nextTick()
      expect(wrapper.find('.ud-drawer-root--push').exists()).toBe(true)
      expect(document.body.querySelector('.ud-drawer-mask')).toBeNull()
      expect(wrapper.find('.ud-drawer').classes()).toContain('ud-drawer--push')

      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        value: 800,
      })
      window.dispatchEvent(new Event('resize'))
      await nextTick()
      await nextTick()
      expect(document.body.querySelector('.ud-drawer-root--overlay')).toBeTruthy()
      expect(document.body.querySelector('.ud-drawer-mask')).toBeTruthy()
    }
    finally {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        value: original,
      })
    }
  })

  it('sets a string width and the default small size', async () => {
    await mountDrawer({ width: '50%' })
    const panel = document.body.querySelector<HTMLElement>('.ud-drawer')!
    expect(panel.classList.contains('ud-drawer--sm')).toBe(true)
    expect(panel.style.getPropertyValue('--ud-drawer-width')).toBe('50%')
  })
})
