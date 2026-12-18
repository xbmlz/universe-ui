// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import Avatar from './Avatar.vue'

const completeDescriptor = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'complete')
const widthDescriptor = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'naturalWidth')

afterEach(() => {
  document.body.innerHTML = ''
  restoreProperty('complete', completeDescriptor)
  restoreProperty('naturalWidth', widthDescriptor)
})

function restoreProperty(name: string, descriptor: PropertyDescriptor | undefined) {
  if (descriptor)
    Object.defineProperty(HTMLImageElement.prototype, name, descriptor)
  else
    delete (HTMLImageElement.prototype as unknown as Record<string, unknown>)[name]
}

function mountAvatar(props: Record<string, unknown>) {
  return mount(Avatar, { props })
}

describe('avatar branches', () => {
  it('reads cached image state for loaded and broken images on mount', async () => {
    let naturalWidth = 64
    Object.defineProperty(HTMLImageElement.prototype, 'complete', {
      configurable: true,
      get: () => true,
    })
    Object.defineProperty(HTMLImageElement.prototype, 'naturalWidth', {
      configurable: true,
      get: () => naturalWidth,
    })

    const loaded = mountAvatar({ src: '/ok.png', name: '张三' })
    await nextTick()
    expect(loaded.find('img').exists()).toBe(true)
    expect(loaded.find('.ud-avatar').classes()).toContain('ud-avatar--image')
    expect(loaded.find('.ud-avatar').classes()).not.toContain('ud-avatar--loading')

    naturalWidth = 0
    const broken = mountAvatar({ src: '/bad.png', name: '张三' })
    await nextTick()
    expect(broken.find('img').exists()).toBe(false)
    expect(broken.find('.ud-avatar__text').text()).toBe('张三')
  })
})
