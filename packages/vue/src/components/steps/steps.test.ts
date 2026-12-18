// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import Steps from './Steps.vue'
import StepsItem from './StepsItem.vue'

function mountSteps(props: Record<string, unknown> = {}) {
  return mount(Steps, {
    props: {
      modelValue: 1,
      ...props,
    },
    slots: {
      default: () => [
        h(StepsItem, { title: '填写信息' }),
        h(StepsItem, { title: '确认信息' }),
        h(StepsItem, { title: '完成' }),
      ],
    },
  })
}

describe('steps', () => {
  it('marks finished, current and waiting steps', () => {
    const wrapper = mountSteps()
    const items = wrapper.findAll('.ud-steps__item')
    expect(items).toHaveLength(3)
    expect(items[0]!.classes()).toContain('is-finish')
    expect(items[1]!.classes()).toContain('is-process')
    expect(items[1]!.attributes('aria-current')).toBe('step')
    expect(items[2]!.classes()).toContain('is-wait')
  })

  it('moves the active step when clickable', async () => {
    const wrapper = mountSteps({ clickable: true })
    const items = wrapper.findAll('.ud-steps__item')
    await items[2]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2])
  })
})
