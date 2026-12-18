// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Upload from './Upload.vue'

function makeFile(name: string, size = 8) {
  const content = 'a'.repeat(size)
  return new File([content], name)
}

function mountUpload(props: Record<string, unknown> = {}) {
  return mount(Upload, {
    props: {
      modelValue: [],
      autoUpload: false,
      ...props,
    },
  })
}

async function choose(wrapper: ReturnType<typeof mountUpload>, files: File[]) {
  const input = wrapper.find('.ud-upload__input')
  Object.defineProperty(input.element, 'files', {
    value: files,
    configurable: true,
  })
  await input.trigger('change')
}

describe('upload', () => {
  it('renders the button and the drop placeholder', () => {
    const wrapper = mountUpload({ drag: true })
    expect(wrapper.find('.ud-upload__drop').exists()).toBe(true)
    expect(wrapper.find('.ud-upload__drop-text').exists()).toBe(true)
  })

  it('adds a chosen file to the model', async () => {
    const wrapper = mountUpload()
    await choose(wrapper, [
      makeFile('a.txt'),
    ])
    const latest = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as Array<Record<string, unknown>>
    expect(latest).toHaveLength(1)
    expect(latest[0]!.name).toBe('a.txt')
    expect(latest[0]!.status).toBe('ready')
  })

  it('stops at maxCount', async () => {
    const wrapper = mountUpload({ maxCount: 1 })
    await choose(wrapper, [
      makeFile('a.txt'),
      makeFile('b.txt'),
    ])
    const latest = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as unknown[]
    expect(latest).toHaveLength(1)
  })

  it('marks a file above maxSize as an error', async () => {
    const wrapper = mountUpload({ maxSize: 10 })
    await choose(wrapper, [
      makeFile('big.txt', 100),
    ])
    const latest = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as Array<Record<string, unknown>>
    expect(latest[0]!.status).toBe('error')
    expect(latest[0]!.error).toContain('File exceeds')
  })

  it('removes a file from the list', async () => {
    const wrapper = mountUpload({
      modelValue: [
        {
          uid: 'upload-1',
          name: 'a.txt',
          size: 8,
          status: 'ready',
          percent: 0,
        },
      ],
    })
    const remove = wrapper.find('.ud-upload__remove')
    expect(remove.exists()).toBe(true)
    await remove.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      [],
    ])
  })

  it('ignores chosen files while disabled', async () => {
    const wrapper = mountUpload({ disabled: true })
    expect((wrapper.find('.ud-upload__input').element as HTMLInputElement).disabled).toBe(true)
    await choose(wrapper, [
      makeFile('a.txt'),
    ])
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
