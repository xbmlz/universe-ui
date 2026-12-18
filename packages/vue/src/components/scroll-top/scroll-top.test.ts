// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import ScrollTop from './ScrollTop.vue'

function setScrollY(value: number) {
  Object.defineProperty(window, 'scrollY', { configurable: true, value })
}

describe('scroll top', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    delete (window as unknown as Record<string, unknown>).scrollTo
    setScrollY(0)
    vi.restoreAllMocks()
  })

  it('appears after the visibility threshold and scrolls to the top', async () => {
    const scrollTo = vi.fn()
    Object.defineProperty(window, 'scrollTo', { configurable: true, value: scrollTo })
    setScrollY(0)
    const wrapper = mount(ScrollTop, {
      props: { visibilityHeight: 200, right: 24, bottom: '48px' },
      attachTo: document.body,
    })
    await nextTick()
    expect(document.body.querySelector('.ud-scroll-top')).toBeNull()

    setScrollY(240)
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    const button = document.body.querySelector<HTMLButtonElement>('.ud-scroll-top')!
    expect(button).toBeTruthy()
    expect(button.style.right).toBe('24px')
    expect(button.style.bottom).toBe('48px')
    expect(button.getAttribute('aria-label')).toBe('Back to top')

    button.click()
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    expect(wrapper.emitted('click')).toHaveLength(1)
    wrapper.unmount()
  })

  it('supports a custom label and reduced motion', async () => {
    const scrollTo = vi.fn()
    Object.defineProperty(window, 'scrollTo', { configurable: true, value: scrollTo })
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: () => ({ matches: true }),
    })
    setScrollY(500)
    const wrapper = mount(ScrollTop, {
      props: { label: '回到顶部' },
      attachTo: document.body,
    })
    await nextTick()
    const button = document.body.querySelector<HTMLButtonElement>('.ud-scroll-top')!
    expect(button.getAttribute('aria-label')).toBe('回到顶部')
    button.click()
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' })
    wrapper.unmount()
  })
})
