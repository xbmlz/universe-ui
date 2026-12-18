// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Tooltip } from '../tooltip'
import Notice from './Notice.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

function mountNotice(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Notice, {
    props: { title: '通知', ...props },
    slots: { default: '正文内容', ...slots },
  })
  mounted.push(wrapper)
  return wrapper
}

describe('notice extras', () => {
  it('closes and emits when the close button is used', async () => {
    const wrapper = mountNotice({ closable: true })
    expect(wrapper.classes()).toContain('ud-notice--closable')
    await wrapper.find('.ud-notice__close').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
  })

  it('runs action callbacks and renders action slots', async () => {
    const onClick = vi.fn()
    const wrapper = mountNotice({
      actions: [
        { text: '重试', onClick },
      ],
    })
    await wrapper.find('.ud-notice__action').trigger('click')
    expect(onClick).toHaveBeenCalledTimes(1)
    wrapper.unmount()

    const custom = mountNotice({}, { actions: '<button class="custom-action">自定义</button>' })
    expect(custom.find('.custom-action').exists()).toBe(true)
  })

  it('applies center/banner/follow classes and hides the title when centered', () => {
    const centered = mountNotice({ align: 'center', banner: true, actionPlacement: 'follow' })
    expect(centered.classes()).toEqual(expect.arrayContaining([
      'ud-notice--center',
      'ud-notice--banner',
      'ud-notice--follow',
    ]))
    expect(centered.find('.ud-notice__title').exists()).toBe(false)
    centered.unmount()

    const follow = mountNotice({ actionPlacement: 'follow' })
    expect(follow.classes()).toContain('ud-notice--follow')
  })

  it('clamps content and forwards only-overflow to the tooltip', () => {
    const wrapper = mountNotice({ maxLines: 2 }, { default: '很长的内容' })
    const content = wrapper.find('.ud-notice__content')
    expect(content.classes()).toContain('ud-notice__content--clamp')
    expect(content.attributes('style')).toContain('line-clamp: 2')
    expect(wrapper.findComponent(Tooltip).props('onlyOverflow')).toBe(true)
  })

  it('supports hidden/custom icons, content prop and title slot', () => {
    const hidden = mountNotice({ showIcon: false })
    expect(hidden.find('.ud-notice__icon').exists()).toBe(false)
    hidden.unmount()

    const custom = mountNotice({}, { icon: '<span class="custom-icon">!</span>', title: '<span class="custom-title">标题槽</span>' })
    expect(custom.find('.custom-icon').exists()).toBe(true)
    expect(custom.find('.custom-title').text()).toBe('标题槽')
    expect(custom.find('.ud-notice__title').exists()).toBe(true)
  })
})
