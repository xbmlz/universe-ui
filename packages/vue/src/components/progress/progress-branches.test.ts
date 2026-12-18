// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import Progress from './Progress.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
})

function mountProgress(props: Record<string, unknown> = {}) {
  const wrapper = mount(Progress, {
    props: {
      percent: 40,
      ...props,
    },
  })
  mounted.push(wrapper)
  return wrapper
}

describe('progress branches', () => {
  it('applies a height and custom label and format', () => {
    const wrapper = mountProgress({
      height: 8,
      label: 'Upload',
      format: value => `${value} left`,
    })
    const root = wrapper.find('.ud-progress')
    expect(root.attributes('style')).toContain('--ud-progress-height: 8px')
    expect(root.attributes('aria-label')).toBe('Upload')
    expect(wrapper.find('.ud-progress__info').text()).toBe('40 left')
  })

  it('hides aria values and info while indeterminate', () => {
    const wrapper = mountProgress({ indeterminate: true })
    const root = wrapper.find('.ud-progress')
    expect(root.attributes('aria-valuenow')).toBeUndefined()
    expect(root.attributes('aria-valuetext')).toBeUndefined()
    expect(root.classes()).toContain('ud-progress--indeterminate')
    expect(wrapper.find('.ud-progress__info').exists()).toBe(false)
  })

  it('places the info before the track when requested', () => {
    const wrapper = mountProgress({ infoPlacement: 'left' })
    const children = wrapper.find('.ud-progress').element.children
    expect(children[0]!.classList.contains('ud-progress__info')).toBe(true)
    expect(wrapper.find('.ud-progress__track').exists()).toBe(true)
  })

  it('renders a circle ring and finished or failed icons', () => {
    const normal = mountProgress({ variant: 'circle', percent: 60 })
    expect(normal.find('.ud-progress__ring').exists()).toBe(true)
    expect(normal.find('.ud-progress__track').exists()).toBe(false)
    expect(normal.find('.ud-progress__info').exists()).toBe(true)

    const success = mountProgress({ variant: 'circle', status: 'success' })
    const successIcon = success.find('svg.ud-progress__icon')
    expect(successIcon.exists()).toBe(true)
    expect(successIcon.find('path').attributes('d')).toContain('M4.6')
    expect(success.find('.ud-progress__info').exists()).toBe(false)

    const error = mountProgress({ variant: 'circle', status: 'error' })
    const errorIcon = error.find('svg.ud-progress__icon')
    expect(errorIcon.exists()).toBe(true)
    expect(errorIcon.find('path').attributes('d')).toContain('M5.6')
  })

  it('keeps the ring for indeterminate result circles and honors showInfo', () => {
    const success = mountProgress({ variant: 'circle', status: 'success', indeterminate: true })
    expect(success.find('.ud-progress__icon').exists()).toBe(false)
    expect(success.find('.ud-progress__ring').exists()).toBe(true)

    const error = mountProgress({ variant: 'circle', status: 'error', indeterminate: true })
    expect(error.find('.ud-progress__icon').exists()).toBe(false)
    expect(error.find('.ud-progress__ring').exists()).toBe(true)

    const hidden = mountProgress({ showInfo: false })
    expect(hidden.find('.ud-progress__info').exists()).toBe(false)
  })
})
