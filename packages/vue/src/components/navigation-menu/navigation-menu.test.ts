// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import NavigationMenu from './NavigationMenu.vue'

// jsdom has no ResizeObserver; NavigationMenu only uses it for auto overflow.
vi.stubGlobal('ResizeObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
})

const items = [
  { key: 'home', label: '首页' },
  { key: 'docs', label: '文档', badge: '12' },
  { key: 'settings', label: '设置' },
]

afterEach(() => {
  document.body.innerHTML = ''
})

function mountMenu(props: Record<string, unknown> = {}) {
  return mount(NavigationMenu, {
    props: {
      items,
      ...props,
    },
  })
}

function links(wrapper: ReturnType<typeof mountMenu>) {
  return wrapper.findAll('.ud-navigation-menu__link')
}

describe('navigation menu', () => {
  it('renders every item label and badge', () => {
    const wrapper = mountMenu()
    expect(links(wrapper).map(link => link.text())).toContain('首页')
    expect(wrapper.find('.ud-navigation-menu__badge').text()).toBe('12')
  })

  it('marks the active item', () => {
    const wrapper = mountMenu({ modelValue: 'docs' })
    const active = wrapper.findAll('.ud-navigation-menu__item').find(item => item.classes().includes('is-active'))
    expect(active).toBeTruthy()
    expect(active!.text()).toContain('文档')
    expect(links(wrapper).find(link => link.attributes('aria-current') === 'page')).toBeTruthy()
  })

  it('writes the clicked item to the model', async () => {
    const wrapper = mountMenu()
    await links(wrapper)[2]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['settings'])
  })

  it('opens a child panel and selects a child item', async () => {
    const wrapper = mountMenu({
      items: [
        { key: 'home', label: '首页' },
        {
          key: 'docs',
          label: '文档',
          children: [
            { key: 'guide', label: '指南' },
            { key: 'api', label: 'API' },
          ],
        },
      ],
    })
    await links(wrapper)[1]!.trigger('click')
    await nextTick()
    await nextTick()
    const options = Array.from(document.body.querySelectorAll<HTMLElement>('.ud-navigation-menu__option'))
    expect(options).toHaveLength(2)
    options[1]!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['api'])
  })
})
