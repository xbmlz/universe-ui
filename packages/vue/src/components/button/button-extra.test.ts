import { Close } from '@icon-park/vue-next'
// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import Button from './Button.vue'
import ButtonGroup from './ButtonGroup.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

function mountButton(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Button, {
    props,
    slots: { default: '保存', ...slots },
  })
  mounted.push(wrapper)
  return wrapper
}

describe('button extras', () => {
  it('applies ghost, selected, block, round and html type modifiers', () => {
    const ghost = mountButton({ type: 'secondary', ghost: true })
    expect(ghost.classes()).toContain('ud-button--ghost')
    ghost.unmount()

    const primaryGhost = mountButton({ type: 'primary', ghost: true })
    expect(primaryGhost.classes()).not.toContain('ud-button--ghost')

    const modifiers = mountButton({
      selected: true,
      block: true,
      round: true,
      htmlType: 'submit',
    })
    expect(modifiers.classes()).toEqual(expect.arrayContaining([
      'ud-button--secondary',
      'ud-button--md',
      'ud-button--selected',
      'ud-button--block',
      'ud-button--round',
    ]))
    expect(modifiers.attributes('aria-pressed')).toBe('true')
    expect(modifiers.attributes('type')).toBe('submit')
    modifiers.unmount()

    const unselected = mountButton({ selected: false })
    expect(unselected.attributes('aria-pressed')).toBe('false')

    const plain = mountButton()
    expect(plain.attributes('type')).toBe('button')
    expect(plain.attributes('aria-pressed')).toBeUndefined()
  })

  it('renders icons on both sides, icon slots and icon-only buttons', () => {
    const left = mountButton({ icon: Close })
    expect(left.find('.ud-button__icon .ud-park').exists()).toBe(true)
    const leftHtml = left.html()
    expect(leftHtml.indexOf('ud-button__icon')).toBeLessThan(leftHtml.indexOf('ud-button__label'))
    left.unmount()

    const right = mountButton({ icon: Close, iconPosition: 'right' })
    const rightHtml = right.html()
    expect(rightHtml.indexOf('ud-button__icon')).toBeGreaterThan(rightHtml.indexOf('ud-button__label'))
    right.unmount()

    const slotted = mountButton({ iconPosition: 'left' }, {
      icon: '<span class="custom-icon">i</span>',
    })
    expect(slotted.find('.ud-button__icon .custom-icon').exists()).toBe(true)
    slotted.unmount()

    const iconOnly = mountButton({ icon: Close, iconOnly: true })
    expect(iconOnly.classes()).toContain('ud-button--icon-only')
    expect(iconOnly.find('.ud-button__label').exists()).toBe(false)
    iconOnly.unmount()

    const bare = mount(Button, {
      props: { icon: Close },
    })
    mounted.push(bare)
    expect(bare.classes()).toContain('ud-button--icon-only')
    expect(bare.find('.ud-button__label').exists()).toBe(false)
  })

  it('swallows clicks while loading', () => {
    const wrapper = mountButton({ loading: true })
    expect(wrapper.classes()).toContain('ud-button--loading')
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    const prevent = vi.spyOn(event, 'preventDefault')
    const stop = vi.spyOn(event, 'stopPropagation')
    wrapper.find('button').element.dispatchEvent(event)
    expect(prevent).toHaveBeenCalled()
    expect(stop).toHaveBeenCalled()
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('renders floating classes and offset styles', () => {
    const wrapper = mountButton({
      float: true,
      floatSize: 'sm',
      floatPosition: 'top-left',
      floatOffset: 32,
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining([
      'ud-button--float',
      'ud-button--float-sm',
      'ud-button--float-top-left',
    ]))
    expect(wrapper.attributes('style')).toContain('--ud-button-float-offset: 32px')
    wrapper.unmount()

    const offset = mountButton({ float: true, floatOffset: '2rem' })
    expect(offset.attributes('style')).toContain('--ud-button-float-offset: 2rem')
    offset.unmount()

    const defaults = mountButton({ float: true })
    expect(defaults.classes()).toContain('ud-button--float-bottom-right')
    expect(defaults.attributes('style')).toContain('--ud-button-float-offset: 24px')
  })

  it('takes its size from a button group and exposes focus', () => {
    const group = mount(ButtonGroup, {
      props: { size: 'lg' },
      slots: {
        default: () => h(Button, null, () => '按钮'),
      },
    })
    mounted.push(group)
    expect(group.find('.ud-button').classes()).toContain('ud-button--lg')
    group.unmount()

    const local = mountButton({ size: 'sm' })
    expect(local.classes()).toContain('ud-button--sm')
    const focus = vi.spyOn(local.find('button').element as HTMLButtonElement, 'focus')
    const vm = local.vm as unknown as { focus: () => void }
    vm.focus()
    expect(focus).toHaveBeenCalled()
  })
})
