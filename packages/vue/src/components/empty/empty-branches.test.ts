// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import Empty from './Empty.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
})

function mountEmpty(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Empty, { props, slots })
  mounted.push(wrapper)
  return wrapper
}

describe('empty branches', () => {
  it('renders an image, numeric size and all copy props', () => {
    const wrapper = mountEmpty({
      image: '/empty.png',
      imageSize: 80,
      title: 'Nothing',
      subtitle: 'Subtitle',
      description: 'Description',
    })
    expect(wrapper.find('img').attributes('src')).toBe('/empty.png')
    expect(wrapper.find('.ud-empty').attributes('style')).toContain('--ud-empty-image-size: 80px')
    expect(wrapper.find('.ud-empty__title').text()).toBe('Nothing')
    expect(wrapper.find('.ud-empty__subtitle').text()).toBe('Subtitle')
    expect(wrapper.find('.ud-empty__description').text()).toBe('Description')
  })

  it('supports named sizes, initial and reversed layouts', () => {
    const sized = mountEmpty({ imageSize: 'lg' })
    expect(sized.find('.ud-empty').attributes('style')).toContain('--ud-empty-image-size: 150px')

    const initial = mountEmpty({ variant: 'initial' })
    const initialRoot = initial.find('.ud-empty')
    expect(initialRoot.classes()).toContain('ud-empty--initial')
    expect(initialRoot.classes()).not.toContain('ud-empty--reverse')
    expect(initialRoot.attributes('style')).toContain('--ud-empty-image-size: 350px')

    const reversed = mountEmpty({ variant: 'initial', reverse: true })
    expect(reversed.find('.ud-empty').classes()).toEqual(expect.arrayContaining([
      'ud-empty--initial',
      'ud-empty--reverse',
    ]))
  })

  it('renders default copy-free state and named slots', () => {
    const plain = mountEmpty()
    expect(plain.find('.ud-empty__title').exists()).toBe(false)
    expect(plain.find('.ud-empty__subtitle').exists()).toBe(false)
    expect(plain.find('.ud-empty__description').exists()).toBe(false)
    expect(plain.find('.ud-empty__glyph').exists()).toBe(true)

    const slotted = mountEmpty({}, {
      image: '<span class="custom-image">image</span>',
      title: '<span class="custom-title">title</span>',
      subtitle: '<span class="custom-subtitle">subtitle</span>',
      description: '<span class="custom-description">description</span>',
    })
    expect(slotted.find('.custom-image').exists()).toBe(true)
    expect(slotted.find('.custom-title').exists()).toBe(true)
    expect(slotted.find('.custom-subtitle').exists()).toBe(true)
    expect(slotted.find('.custom-description').exists()).toBe(true)
  })
})
