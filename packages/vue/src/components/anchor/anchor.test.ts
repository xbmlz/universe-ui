// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Anchor from './Anchor.vue'

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

const items = [
  { key: 'intro', label: '介绍' },
  {
    key: 'usage',
    label: '使用',
    children: [
      { key: 'basic', label: '基础用法' },
    ],
  },
]

describe('anchor', () => {
  it('renders a link per item and its children', () => {
    const wrapper = mount(Anchor, {
      props: { items },
    })
    const links = wrapper.findAll('.ud-anchor__link')
    expect(links).toHaveLength(3)
    expect(links.map(link => link.text())).toEqual(['介绍', '使用', '基础用法'])
  })

  it('marks child links as sub entries with their depth', () => {
    const wrapper = mount(Anchor, {
      props: { items },
    })
    const sub = wrapper.findAll('.ud-anchor__link')[2]!
    expect(sub.classes()).toContain('ud-anchor__link--sub')
    expect(sub.attributes('style')).toContain('--ud-anchor-depth: 1')
  })

  it('scrolls to the section and marks the clicked link as current', async () => {
    for (const key of ['intro', 'usage', 'basic']) {
      const section = document.createElement('section')
      section.id = key
      document.body.appendChild(section)
    }
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const wrapper = mount(Anchor, {
      props: { items },
    })
    const links = wrapper.findAll('.ud-anchor__link')
    await links[1]!.trigger('click')
    expect(scrollTo).toHaveBeenCalled()
    expect(wrapper.findAll('.ud-anchor__link')[1]!.attributes('aria-current')).toBe('true')
  })
})
