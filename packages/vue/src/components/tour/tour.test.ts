// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Tour from './Tour.vue'

const steps = [
  { target: '#first', title: '第一步', description: '欢迎使用' },
  {
    target: '#second',
    title: '第二步',
    description: '继续探索',
    placement: 'top' as const,
  },
]

let targets: HTMLElement[] = []

function createTargets() {
  targets = ['first', 'second'].map((id) => {
    const element = document.createElement('div')
    element.id = id
    document.body.appendChild(element)
    return element
  })
  vi.spyOn(targets[0]!, 'getBoundingClientRect').mockReturnValue({
    top: 100,
    left: 100,
    width: 200,
    height: 40,
    right: 300,
    bottom: 140,
    x: 100,
    y: 100,
    toJSON: () => ({}),
  } as DOMRect)
  vi.spyOn(targets[1]!, 'getBoundingClientRect').mockReturnValue({
    top: 300,
    left: 100,
    width: 160,
    height: 40,
    right: 260,
    bottom: 340,
    x: 100,
    y: 300,
    toJSON: () => ({}),
  } as DOMRect)
}

afterEach(() => {
  targets.forEach(target => target.remove())
  targets = []
  vi.restoreAllMocks()
})

function mountTour(props = {}) {
  createTargets()
  return mount(Tour, {
    props: {
      steps,
      teleport: false,
      open: true,
      previousText: '上一步',
      nextText: '下一步',
      finishText: '完成',
      skipText: '跳过',
      ...props,
    },
    attachTo: document.body,
  })
}

function buttonByText(wrapper: ReturnType<typeof mountTour>, text: string) {
  return wrapper.findAll('button').find(button => button.text() === text)!
}

describe('tour', () => {
  it('renders a step, highlights its target and positions the panel', async () => {
    const wrapper = mountTour()
    await flushPromises()
    expect(wrapper.find('.ud-tour__panel').exists()).toBe(true)
    expect(wrapper.find('.ud-tour__progress').text()).toBe('1 / 2')
    expect(wrapper.find('.ud-tour__title').text()).toBe('第一步')
    expect(wrapper.find('.ud-tour__body').text()).toBe('欢迎使用')
    expect(wrapper.find('.ud-tour__spotlight').attributes('style')).toContain('top: 92px')
    expect(wrapper.find('.ud-tour__spotlight').attributes('style')).toContain('width: 216px')
    expect(wrapper.find('.ud-tour__panel').classes()).toContain('ud-tour__panel--bottom')
    const style = wrapper.find('.ud-tour__panel').attributes('style')
    expect(style).toContain('top: 160px')
    expect(style).toContain('left: 40px')
    expect(buttonByText(wrapper, '上一步')).toBeUndefined()
    wrapper.unmount()
  })

  it('moves through steps and finishes the tour', async () => {
    const wrapper = mountTour()
    await flushPromises()
    await buttonByText(wrapper, '下一步').trigger('click')
    await flushPromises()
    expect(wrapper.emitted('update:current')?.at(-1)).toEqual([1])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([1])
    expect(wrapper.find('.ud-tour__title').text()).toBe('第二步')
    expect(wrapper.find('.ud-tour__panel').classes()).toContain('ud-tour__panel--top')

    await buttonByText(wrapper, '上一步').trigger('click')
    await flushPromises()
    expect(wrapper.emitted('update:current')?.at(-1)).toEqual([0])

    await buttonByText(wrapper, '下一步').trigger('click')
    await flushPromises()
    await buttonByText(wrapper, '完成').trigger('click')
    expect(wrapper.emitted('finish')).toHaveLength(1)
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
    expect(wrapper.emitted('close')).toHaveLength(1)
    wrapper.unmount()
  })

  it('skips and closes from the mask and keyboard', async () => {
    const wrapper = mountTour({ maskClosable: true })
    await flushPromises()
    await buttonByText(wrapper, '跳过').trigger('click')
    expect(wrapper.emitted('skip')).toHaveLength(1)
    expect(wrapper.emitted('close')).toHaveLength(1)
    wrapper.unmount()

    const maskWrapper = mountTour({ maskClosable: true })
    await flushPromises()
    await maskWrapper.find('.ud-tour__root').trigger('click')
    expect(maskWrapper.emitted('close')).toHaveLength(1)
    maskWrapper.unmount()

    const keyboardWrapper = mountTour()
    await flushPromises()
    await keyboardWrapper.find('.ud-tour__root').trigger('keydown', { key: 'Escape' })
    expect(keyboardWrapper.emitted('close')).toHaveLength(1)
    keyboardWrapper.unmount()
  })

  it('centers the panel when the step has no target', async () => {
    const wrapper = mountTour({
      steps: [
        { title: '欢迎', description: '没有目标元素' },
      ],
    })
    await flushPromises()
    expect(wrapper.find('.ud-tour__spotlight').exists()).toBe(false)
    expect(wrapper.find('.ud-tour__panel').classes()).toContain('ud-tour__panel--center')
    wrapper.unmount()
  })

  it('does not close from the mask by default and handles the close button', async () => {
    const wrapper = mountTour()
    await flushPromises()
    await wrapper.find('.ud-tour__root').trigger('click')
    expect(wrapper.emitted('close')).toBeUndefined()
    await wrapper.find('.ud-tour__close').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
    wrapper.unmount()
  })

  it('restores focus after closing', async () => {
    createTargets()
    const trigger = document.createElement('button')
    document.body.appendChild(trigger)
    trigger.focus()
    const wrapper = mount(Tour, {
      props: { steps, teleport: false, open: false },
      attachTo: document.body,
    })
    await wrapper.setProps({ open: true })
    await flushPromises()
    expect(document.activeElement).toBe(wrapper.find('.ud-tour__panel').element)
    await wrapper.setProps({ open: false })
    expect(document.activeElement).toBe(trigger)
    trigger.remove()
    wrapper.unmount()
  })
})
