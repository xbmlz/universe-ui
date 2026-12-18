// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Progress from './Progress.vue'

function mountProgress(props: Record<string, unknown> = {}) {
  return mount(Progress, {
    props: {
      percent: 50,
      ...props,
    },
  })
}

describe('progress', () => {
  it('renders the percentage text', () => {
    const wrapper = mountProgress()
    expect(wrapper.find('.ud-progress__info').text()).toContain('50')
  })

  it('exposes the progressbar role', () => {
    const wrapper = mountProgress({ percent: 30 })
    const bar = wrapper.find('[role="progressbar"]')
    expect(bar.exists()).toBe(true)
    expect(bar.attributes('aria-valuenow')).toBe('30')
  })

  it('clamps percentages above 100', () => {
    const wrapper = mountProgress({ percent: 120 })
    expect(wrapper.find('.ud-progress').attributes('style')).toContain('--ud-progress-value: 100')
  })
})
