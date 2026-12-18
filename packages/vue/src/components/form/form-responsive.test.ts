// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import Form from './Form.vue'
import FormItem from './FormItem.vue'

const originalMatchMedia = window.matchMedia

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn(() => ({
    matches,
    media: '(max-width: 599px)',
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

afterEach(() => {
  window.matchMedia = originalMatchMedia
})

const Host = defineComponent({
  components: { Form, FormItem },
  props: {
    responsive: { type: Boolean, default: true },
  },
  setup() {
    return () => h(Form, {
      columns: 2,
      responsive: true,
    }, () => h(FormItem, {
      span: 2,
    }, () => h('input')))
  },
})

describe('form responsive columns', () => {
  it('keeps the configured columns on a wide viewport', () => {
    mockMatchMedia(false)
    const wrapper = mount(Host)
    const fields = wrapper.find('.ud-form__fields')
    expect(fields.attributes('style')).toContain('--ud-form-columns: 2')
    expect(wrapper.find('.ud-form-item').attributes('style')).toContain('grid-column: span 2')
  })

  it('collapses to one column and clamps the span on a narrow viewport', async () => {
    mockMatchMedia(true)
    const wrapper = mount(Host)
    await nextTick()
    const fields = wrapper.find('.ud-form__fields')
    expect(fields.attributes('style')).toContain('--ud-form-columns: 1')
    expect(wrapper.find('.ud-form-item').attributes('style')).toContain('grid-column: span 1')
  })
})
