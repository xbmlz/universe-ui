// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SignaturePad from './SignaturePad.vue'

const context = {
  lineCap: '',
  lineJoin: '',
  lineWidth: 0,
  strokeStyle: '',
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  stroke: vi.fn(),
  clearRect: vi.fn(),
  save: vi.fn(),
  restore: vi.fn(),
  setTransform: vi.fn(),
  drawImage: vi.fn(),
}

let getContextSpy: ReturnType<typeof vi.spyOn>
let toDataURLSpy: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D)
  toDataURLSpy = vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,abc')
  vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 320,
    height: 180,
    top: 0,
    left: 0,
    right: 320,
    bottom: 180,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  } as DOMRect)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('signature pad', () => {
  it('draws a stroke and emits the data URL', async () => {
    const wrapper = mount(SignaturePad, {
      props: { label: '签名' },
    })
    expect(wrapper.find('.ud-signature-pad__placeholder').text()).toBe('Sign here')
    const canvas = wrapper.find('canvas')
    await canvas.trigger('pointerdown', { button: 0, clientX: 10, clientY: 10 })
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 50, clientY: 40 }))
    window.dispatchEvent(new MouseEvent('pointerup'))
    await wrapper.vm.$nextTick()

    expect(context.stroke).toHaveBeenCalled()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['data:image/png;base64,abc'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['data:image/png;base64,abc'])
    expect(wrapper.find('.ud-signature-pad__placeholder').exists()).toBe(false)
    expect(wrapper.find('.ud-signature-pad__actions').exists()).toBe(true)
  })

  it('clears the canvas and resets the value', async () => {
    const wrapper = mount(SignaturePad, {
      props: { modelValue: 'data:image/png;base64,old' },
    })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.ud-signature-pad__actions').exists()).toBe(true)
    await wrapper.find('.ud-signature-pad__actions button').trigger('click')
    expect(context.clearRect).toHaveBeenCalled()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(wrapper.find('.ud-signature-pad__placeholder').exists()).toBe(true)
  })

  it('exposes clear, isEmpty and toDataURL', () => {
    const wrapper = mount(SignaturePad)
    const exposed = wrapper.vm as unknown as {
      clear: () => void
      isEmpty: () => boolean
      toDataURL: () => string
    }
    expect(exposed.isEmpty()).toBe(true)
    expect(exposed.toDataURL()).toBe('data:image/png;base64,abc')
    exposed.clear()
    expect(exposed.isEmpty()).toBe(true)
    expect(toDataURLSpy).toHaveBeenCalled()
    expect(getContextSpy).toHaveBeenCalledWith('2d')
  })

  it('ignores drawing and clearing while disabled', async () => {
    const wrapper = mount(SignaturePad, {
      props: { disabled: true, modelValue: 'data:image/png;base64,old' },
    })
    await wrapper.find('canvas').trigger('pointerdown', { button: 0, clientX: 1, clientY: 1 })
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 20, clientY: 20 }))
    window.dispatchEvent(new MouseEvent('pointerup'))
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.find('.ud-signature-pad__actions button').attributes('disabled')).toBeDefined()
  })
})
