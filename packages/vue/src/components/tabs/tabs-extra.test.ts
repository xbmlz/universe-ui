// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Tab from './Tab.vue'
import Tabs from './Tabs.vue'

const mounted: Array<{ unmount: () => void }> = []

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => setTimeout(callback, 0, 0) as unknown as number)
  vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id))
})

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function mountTabs(props: Record<string, unknown> = {}, tabProps: Record<string, unknown> = {}) {
  const wrapper = mount(Tabs, {
    props: {
      modelValue: 'a',
      ...props,
    },
    slots: {
      default: () => [
        h(Tab, { value: 'a', ...tabProps }, () => '邮件'),
        h(Tab, { value: 'b', ...tabProps }, () => '短信'),
        h(Tab, { value: 'c', ...tabProps }, () => '站内信'),
      ],
    },
    attachTo: document.body,
  })
  mounted.push(wrapper)
  return wrapper
}

function mockWidth(element: Element, width: number) {
  element.getBoundingClientRect = () => ({
    bottom: 0,
    height: 20,
    left: 0,
    right: width,
    top: 0,
    width,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  }) as DOMRect
}

async function flushAnimation() {
  await new Promise(resolve => setTimeout(resolve, 0))
  await nextTick()
}

describe('tabs extras', () => {
  it('applies variant, size, divider and overflow classes', () => {
    const wrapper = mountTabs({
      variant: 'capsule',
      size: 'lg',
      divider: true,
      overflow: 'none',
    })
    const root = wrapper.find('.ud-tabs')
    expect(root.classes()).toContain('ud-tabs--capsule')
    expect(root.classes()).toContain('ud-tabs--md')
    expect(root.classes()).not.toContain('ud-tabs--divider')
    expect(root.classes()).toContain('ud-tabs--overflow-none')

    const line = mountTabs({
      variant: 'line',
      divider: true,
    })
    expect(line.find('.ud-tabs').classes()).toContain('ud-tabs--divider')
  })

  it('emits add from the card add button', async () => {
    const wrapper = mountTabs({
      variant: 'card',
      addable: true,
    })
    const add = wrapper.find('.ud-tabs__add')
    expect(add.exists()).toBe(true)
    await add.trigger('click')
    expect(wrapper.emitted('add')).toHaveLength(1)
  })

  it('shows scroll paging controls and scrolls the viewport', async () => {
    const wrapper = mountTabs({ overflow: 'scroll' })
    const viewport = wrapper.find('.ud-tabs__viewport').element as HTMLElement
    let left = 0
    Object.defineProperty(viewport, 'clientWidth', { configurable: true, value: 100 })
    Object.defineProperty(viewport, 'scrollWidth', { configurable: true, value: 300 })
    Object.defineProperty(viewport, 'scrollLeft', {
      configurable: true,
      get: () => left,
      set: (value: number) => {
        left = value
      },
    })
    const scrollBy = vi.fn((options: ScrollToOptions) => {
      left += options.left ?? 0
    })
    viewport.scrollBy = scrollBy as unknown as typeof viewport.scrollBy
    viewport.dispatchEvent(new Event('scroll'))
    await flushAnimation()

    const controls = wrapper.findAll('.ud-tabs__control')
    expect(controls).toHaveLength(2)
    expect((controls[0]!.element as HTMLButtonElement).disabled).toBe(true)
    expect((controls[1]!.element as HTMLButtonElement).disabled).toBe(false)
    await controls[1]!.trigger('click')
    expect(scrollBy).toHaveBeenCalledWith({ behavior: 'smooth', left: 100 })

    viewport.dispatchEvent(new Event('scroll'))
    await flushAnimation()
    expect((wrapper.findAll('.ud-tabs__control')[0]!.element as HTMLButtonElement).disabled).toBe(false)
    await wrapper.findAll('.ud-tabs__control')[0]!.trigger('click')
    expect(scrollBy).toHaveBeenLastCalledWith({ behavior: 'smooth', left: -100 })
  })

  it('collapses overflowing tabs into the more menu and selects from it', async () => {
    const wrapper = mountTabs({
      modelValue: 'a',
      overflow: 'more',
    })
    mockWidth(wrapper.find('.ud-tabs').element, 100)
    wrapper.findAll('.ud-tab').forEach(tab => mockWidth(tab.element, 50))
    mockWidth(wrapper.find('.ud-tabs__more-measure').element, 40)
    wrapper.find('.ud-tabs__viewport').element.dispatchEvent(new Event('scroll'))
    await flushAnimation()

    // Scroll events are ignored in more mode; trigger layout via a prop change instead.
    await wrapper.setProps({ overflow: 'more', size: 'md' })
    const tabs = wrapper.findAll('.ud-tab')
    expect(wrapper.find('.ud-tabs').classes()).toContain('ud-tabs--overflowing')
    expect((tabs[0]!.element as HTMLElement).hidden).toBe(false)
    expect((tabs[1]!.element as HTMLElement).hidden).toBe(true)
    expect((tabs[2]!.element as HTMLElement).hidden).toBe(true)

    const trigger = wrapper.find('.ud-tabs__more-trigger')
    expect(trigger.exists()).toBe(true)
    vi.useFakeTimers()
    try {
      await wrapper.find('.ud-tabs__more').trigger('pointerenter')
      await vi.advanceTimersByTimeAsync(350)
      await nextTick()
      const items = Array.from(document.body.querySelectorAll<HTMLElement>('.ud-dropdown__item'))
      expect(items.map(item => item.textContent?.trim())).toEqual(['短信', '站内信'])
      items[1]!.click()
      await nextTick()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['c'])
    }
    finally {
      vi.useRealTimers()
    }
  })

  it('degrades a capsule large size to medium', () => {
    const wrapper = mountTabs({ variant: 'capsule', size: 'lg' })
    expect(wrapper.find('.ud-tabs').classes()).toContain('ud-tabs--md')
    const line = mountTabs({ variant: 'line', size: 'lg' })
    expect(line.find('.ud-tabs').classes()).toContain('ud-tabs--lg')
  })

  it('closes a tab and selects the previous enabled tab when it was selected', async () => {
    const wrapper = mount(Tabs, {
      props: { modelValue: 'b' },
      slots: {
        default: () => [
          h(Tab, { value: 'a' }, () => '邮件'),
          h(Tab, { value: 'b', closable: true }, () => '短信'),
          h(Tab, { value: 'c' }, () => '站内信'),
        ],
      },
    })
    const shell = wrapper.find('.ud-tab-shell')
    expect(shell.exists()).toBe(true)
    await shell.find('.ud-tab__close').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['a'])
  })

  it('emits close for an unselected closable tab without changing the model', async () => {
    const wrapper = mount(Tabs, {
      props: { modelValue: 'a' },
      slots: {
        default: () => [
          h(Tab, { value: 'a' }, () => '邮件'),
          h(Tab, { value: 'b', closable: true }, () => '短信'),
        ],
      },
    })
    const shells = wrapper.findAll('.ud-tab-shell')
    await shells[0]!.find('.ud-tab__close').trigger('click')
    expect(wrapper.findAllComponents(Tab)[1]!.emitted('close')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('renders count and dot badges', () => {
    const count = mount(Tabs, {
      props: { modelValue: 'a' },
      slots: {
        default: () => [
          h(Tab, { value: 'a', badge: 5 }, () => '邮件'),
          h(Tab, { value: 'b', badge: 0 }, () => '短信'),
          h(Tab, { value: 'c', badge: true }, () => '站内信'),
        ],
      },
    })
    mounted.push(count)
    const badges = count.findAll('.ud-tab__badge')
    expect(badges).toHaveLength(3)
    expect(badges[0]!.text()).toBe('5')
    expect(badges[1]!.text()).toBe('0')
    expect(badges[2]!.classes()).toContain('ud-tab__badge--dot')
  })

  it('assigns roving tabindex to the first enabled tab when nothing matches the model', async () => {
    const wrapper = mount(Tabs, {
      props: { modelValue: 'missing' },
      slots: {
        default: () => [
          h(Tab, { value: 'a', disabled: true }, () => '邮件'),
          h(Tab, { value: 'b' }, () => '短信'),
          h(Tab, { value: 'c' }, () => '站内信'),
        ],
      },
    })
    mounted.push(wrapper)
    await nextTick()
    const tabs = wrapper.findAll('.ud-tab')
    expect(tabs[0]!.attributes('tabindex')).toBe('-1')
    expect(tabs[1]!.attributes('tabindex')).toBe('0')
    expect(tabs[2]!.attributes('tabindex')).toBe('-1')
  })
})
