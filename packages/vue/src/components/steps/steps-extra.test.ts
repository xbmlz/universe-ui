import { Check, Close } from '@icon-park/vue-next'
// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h, nextTick, ref } from 'vue'
import ParkIcon from '../../internal/park-icon.vue'
import Steps from './Steps.vue'
import StepsItem from './StepsItem.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

function mountSteps(
  props: Record<string, unknown> = {},
  items: Array<Record<string, unknown>> = [
    { title: '一' },
    { title: '二' },
    { title: '三' },
  ],
) {
  const wrapper = mount(Steps, {
    props: { modelValue: 1, ...props },
    slots: {
      default: () => items.map(item => h(StepsItem, item)),
    },
  })
  mounted.push(wrapper)
  return wrapper
}

describe('steps extras', () => {
  it('renders error icon, process number and a danger connector before a failed step', async () => {
    const wrapper = mount(Steps, {
      props: { modelValue: 0 },
      slots: {
        default: () => [
          h(StepsItem, { title: '一' }, {
            description: () => '说明',
          }),
          h(StepsItem, { title: '二', status: 'error' }),
        ],
      },
    })
    mounted.push(wrapper)
    await nextTick()
    const items = wrapper.findAll('.ud-steps__item')
    expect(items[0]!.classes()).toContain('is-process')
    expect(items[1]!.classes()).toContain('is-error')
    expect(items[0]!.find('.ud-steps__line').classes()).toContain('is-danger')
    expect(items[0]!.find('.ud-steps__node').text()).toBe('1')
    expect(items[1]!.find('.ud-steps__node').text()).toBe('')
    const icons = items[1]!.findAllComponents(ParkIcon)
    expect(icons.some(icon => icon.props('icon') === Close)).toBe(true)
    expect(items[0]!.find('.ud-steps__description').text()).toBe('说明')
  })

  it('renders a check icon for a finished step and hides the last connector', async () => {
    const wrapper = mountSteps({ modelValue: 1 })
    await nextTick()
    const items = wrapper.findAll('.ud-steps__item')
    expect(items[0]!.classes()).toContain('is-finish')
    const icons = items[0]!.findAllComponents(ParkIcon)
    expect(icons.some(icon => icon.props('icon') === Check)).toBe(true)
    expect(items[0]!.find('.ud-steps__line').classes()).toContain('is-brand')
    expect(items[1]!.find('.ud-steps__line').classes()).toContain('is-muted')
    expect(items[2]!.find('.ud-steps__line').exists()).toBe(false)
  })

  it('uses dotted rails for the vertical simple variant', async () => {
    const wrapper = mountSteps(
      { modelValue: 1, variant: 'simple', direction: 'vertical' },
      [
        { title: '一' },
        { title: '二', status: 'error' },
        { title: '三' },
      ],
    )
    await nextTick()
    expect(wrapper.classes()).toEqual(expect.arrayContaining([
      'ud-steps--vertical',
      'ud-steps--simple',
    ]))
    const items = wrapper.findAll('.ud-steps__item')
    expect(items[0]!.find('.ud-steps__node').text()).toBe('')
    expect(items[0]!.find('.ud-steps__rail').exists()).toBe(true)
    expect(items[0]!.find('.ud-steps__line').classes()).toContain('is-muted')
    expect(items[0]!.find('.ud-steps__line').classes()).not.toContain('is-danger')
  })

  it('renders text-only items and separators for the horizontal simple variant', async () => {
    const wrapper = mountSteps({ variant: 'simple', direction: 'horizontal' })
    await nextTick()
    expect(wrapper.findAll('.ud-steps__rail')).toHaveLength(0)
    expect(wrapper.findAll('.ud-steps__sep')).toHaveLength(2)
    expect(wrapper.findAll('.ud-steps__item')[2]!.find('.ud-steps__sep').exists()).toBe(false)
  })

  it('supports icon, title and description slots', () => {
    const wrapper = mount(Steps, {
      props: { modelValue: 0 },
      slots: {
        default: () => [
          h(StepsItem, { title: '一', description: '描述' }),
          h(StepsItem, { title: '二' }, {
            icon: () => h('span', { class: 'custom-step-icon' }, '★'),
            title: () => h('span', { class: 'custom-step-title' }, '自定义'),
            description: () => h('span', { class: 'custom-step-desc' }, '说明'),
          }),
        ],
      },
    })
    mounted.push(wrapper)
    expect(wrapper.find('.custom-step-icon').exists()).toBe(true)
    expect(wrapper.find('.custom-step-title').text()).toBe('自定义')
    expect(wrapper.find('.custom-step-desc').text()).toBe('说明')
    expect(wrapper.findAll('.ud-steps__description')[0]!.text()).toBe('描述')
  })

  it('picks a step from the keyboard only when clickable', async () => {
    const wrapper = mountSteps({ clickable: true })
    const items = wrapper.findAll('.ud-steps__item')
    expect(wrapper.classes()).toContain('is-clickable')
    expect(items[0]!.attributes('role')).toBe('button')
    expect(items[0]!.attributes('tabindex')).toBe('0')
    await items[2]!.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2])
    await items[1]!.trigger('keydown', { key: ' ' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([1])

    const plain = mountSteps()
    const plainItems = plain.findAll('.ud-steps__item')
    expect(plainItems[0]!.attributes('role')).toBeUndefined()
    await plainItems[2]!.trigger('click')
    expect(plain.emitted('update:modelValue')).toBeUndefined()
  })

  it('recomputes indexes and statuses when an item unmounts', async () => {
    const show = ref(true)
    const wrapper = mount({
      setup() {
        return () => h(Steps, { modelValue: 1 }, {
          default: () => [
            h(StepsItem, { title: '一' }),
            show.value
              ? h(StepsItem, { title: '二' })
              : null,
            h(StepsItem, { title: '三' }),
          ],
        })
      },
    })
    mounted.push(wrapper)
    expect(wrapper.findAll('.ud-steps__item')).toHaveLength(3)
    show.value = false
    await nextTick()
    const items = wrapper.findAll('.ud-steps__item')
    expect(items).toHaveLength(2)
    expect(items[1]!.classes()).toContain('is-process')
    expect(items[1]!.attributes('aria-current')).toBe('step')
  })

  it('recomputes statuses when the active step changes', async () => {
    const wrapper = mountSteps({ modelValue: 1 })
    expect(wrapper.findAll('.ud-steps__item')[0]!.classes()).toContain('is-finish')
    await wrapper.setProps({ modelValue: 2 })
    const items = wrapper.findAll('.ud-steps__item')
    expect(items[1]!.classes()).toContain('is-finish')
    expect(items[2]!.classes()).toContain('is-process')
    expect(items[2]!.attributes('aria-current')).toBe('step')
    expect(items[0]!.find('.ud-steps__line').classes()).toContain('is-brand')
  })
})
