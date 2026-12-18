// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import QrCode from './QrCode.vue'

describe('qr code', () => {
  it('renders an accessible svg with the encoded path', () => {
    const wrapper = mount(QrCode, {
      props: { value: 'https://example.com', size: 120, margin: 2 },
    })
    const svg = wrapper.find('svg')
    expect(svg.exists()).toBe(true)
    expect(svg.attributes('role')).toBe('img')
    expect(svg.attributes('aria-label')).toBe('QR code')
    expect(svg.attributes('viewBox')).toBe('0 0 29 29')
    expect(svg.find('path').attributes('d')).toContain('M')
    expect(wrapper.attributes('style')).toContain('width: 120px')
  })

  it('supports color, background and label overrides', () => {
    const wrapper = mount(QrCode, {
      props: {
        value: 'HELLO',
        color: 'red',
        background: 'white',
        label: '扫码打开',
      },
    })
    expect(wrapper.attributes('style')).toContain('--ud-qr-code-color: red')
    expect(wrapper.attributes('style')).toContain('--ud-qr-code-bg: white')
    expect(wrapper.find('svg').attributes('aria-label')).toBe('扫码打开')
  })

  it('shows an empty placeholder when there is no value or the payload is too long', () => {
    const empty = mount(QrCode)
    expect(empty.find('svg').exists()).toBe(false)
    expect(empty.find('.ud-qr-code__empty').exists()).toBe(true)
    expect(empty.attributes('data-empty')).toBe('true')

    const oversized = mount(QrCode, {
      props: {
        value: 'A'.repeat(214),
      },
    })
    expect(oversized.find('svg').exists()).toBe(false)
    expect(oversized.attributes('data-empty')).toBe('true')
  })
})
