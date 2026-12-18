// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { ImageViewer } from '../imageviewer'
import Upload from './Upload.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function makeFile(name: string, size = 8) {
  return new File([
    'a'.repeat(size),
  ], name)
}

function mountUpload(props: Record<string, unknown> = {}) {
  const wrapper = mount(Upload, {
    props: { modelValue: [], autoUpload: false, ...props },
  })
  mounted.push(wrapper)
  return wrapper
}

async function choose(wrapper: ReturnType<typeof mountUpload>, files: File[]) {
  const input = wrapper.find('.ud-upload__input')
  Object.defineProperty(input.element, 'files', { value: files, configurable: true })
  await input.trigger('change')
}

function entry(uid: string, name: string, extra: Record<string, unknown> = {}) {
  return {
    uid,
    name,
    size: 8,
    status: 'ready',
    percent: 0,
    ...extra,
  }
}

describe('upload branches', () => {
  it('reveals the hidden drop area only while dragging and handles root drag events', async () => {
    const wrapper = mountUpload({ drag: 'hidden', tip: '拖拽上传' })
    expect(wrapper.find('.ud-upload__drop').exists()).toBe(false)
    expect(wrapper.find('.ud-upload__tip').exists()).toBe(false)
    const root = wrapper.find('.ud-upload')
    const transfer = {
      types: ['Files'],
      files: [
        makeFile('a.txt'),
      ],
    }

    await root.trigger('dragover', { dataTransfer: transfer })
    await nextTick()
    expect(wrapper.find('.ud-upload__drop').exists()).toBe(true)
    expect(wrapper.find('.ud-upload__drop').classes()).toContain('is-dragging')
    expect(wrapper.find('.ud-upload__drop-hint').text()).toBe('拖拽上传')

    await root.trigger('dragleave', { relatedTarget: wrapper.find('.ud-upload__input').element })
    await nextTick()
    expect(wrapper.find('.ud-upload__drop').exists()).toBe(true)

    await root.trigger('dragleave', { relatedTarget: document.body })
    await nextTick()
    expect(wrapper.find('.ud-upload__drop').exists()).toBe(false)

    await root.trigger('dragover', { dataTransfer: transfer })
    await nextTick()
    await root.trigger('drop', { dataTransfer: transfer })
    await nextTick()
    const latest = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as Array<{ name: string }>
    expect(latest.map(file => file.name)).toEqual(['a.txt'])
    expect(wrapper.find('.ud-upload__drop').exists()).toBe(false)
  })

  it('ignores drag and pick while the limit is reached', async () => {
    const wrapper = mountUpload({
      drag: true,
      maxCount: 1,
      modelValue: [
        entry('a', 'a.txt'),
      ],
    })
    const input = wrapper.find('.ud-upload__input').element as HTMLInputElement
    const click = vi.spyOn(input, 'click').mockImplementation(() => {})
    await wrapper.find('.ud-upload__drop').trigger('click')
    expect(click).not.toHaveBeenCalled()
    const drop = wrapper.find('.ud-upload__drop')
    await drop.trigger('dragover', {
      dataTransfer: {
        types: ['Files'],
        files: [],
      },
    })
    expect(drop.classes()).not.toContain('is-dragging')
    await drop.trigger('drop', {
      dataTransfer: {
        types: ['Files'],
        files: [
          makeFile('b.txt'),
        ],
      },
    })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    const button = mountUpload({
      drag: false,
      maxCount: 1,
      modelValue: [
        entry('a', 'a.txt'),
      ],
    })
    const buttonInput = button.find('.ud-upload__input').element as HTMLInputElement
    const buttonClick = vi.spyOn(buttonInput, 'click').mockImplementation(() => {})
    expect(button.find('.ud-upload__button').attributes('disabled')).toBeDefined()
    await button.find('.ud-upload__button').trigger('click')
    expect(buttonClick).not.toHaveBeenCalled()
  })

  it('creates and revokes object URLs for picture lists', async () => {
    const createObjectURL = vi.fn(() => 'blob:new')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL })
    const wrapper = mountUpload({
      listType: 'picture',
      previewable: true,
      tip: '仅支持图片',
      modelValue: [
        entry('p0', 'empty.png'),
      ],
    })
    expect(wrapper.find('.ud-upload__drop').exists()).toBe(false)
    expect(wrapper.find('.ud-upload__button').exists()).toBe(false)
    expect(wrapper.find('.ud-upload__tip').text()).toBe('仅支持图片')
    expect(wrapper.find('.ud-upload__thumb--empty').exists()).toBe(true)
    const input = wrapper.find('.ud-upload__input').element as HTMLInputElement
    const click = vi.spyOn(input, 'click').mockImplementation(() => {})
    await wrapper.find('.ud-upload__tile').trigger('click')
    expect(click).toHaveBeenCalledTimes(1)
    await choose(wrapper, [
      makeFile('new.png'),
    ])
    expect(createObjectURL).toHaveBeenCalledTimes(1)
    const latest = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as Array<Record<string, unknown>>
    expect(latest.find(file => file.name === 'new.png')!.url).toBe('blob:new')
    wrapper.unmount()

    revokeObjectURL.mockClear()
    const withUrl = mountUpload({
      listType: 'picture',
      maxCount: 1,
      modelValue: [
        entry('p1', 'a.png', { url: 'blob:old' }),
      ],
    })
    expect(withUrl.find('.ud-upload__tile').exists()).toBe(false)
    await withUrl.find('.ud-upload__remove').trigger('click')
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:old')
    withUrl.unmount()

    const mountedUrl = mountUpload({
      modelValue: [
        entry('p2', 'b.png', { url: 'blob:keep' }),
      ],
    })
    mountedUrl.unmount()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:keep')
  })

  it('skips retrying an error file without a raw File', async () => {
    const calls: string[] = []
    const wrapper = mountUpload({
      autoUpload: true,
      customRequest: (file: File) => {
        calls.push(file.name)
      },
      modelValue: [
        entry('e1', 'bad.pdf', { status: 'error', error: 'x' }),
      ],
    })
    await wrapper.find('.ud-upload__retry').trigger('click')
    await nextTick()
    expect(calls).toEqual([])
  })

  it('reports network errors and skips non-computable progress', async () => {
    const requests: FakeXhr[] = []
    class FakeXhr {
      status = 200
      responseText = 'ok'
      withCredentials = false
      upload: { onprogress?: (event: { lengthComputable: boolean, loaded: number, total: number }) => void } = {}
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      open() {}
      setRequestHeader() {}
      send() {
        requests.push(this)
      }
    }
    vi.stubGlobal('XMLHttpRequest', FakeXhr)
    try {
      const wrapper = mountUpload({ autoUpload: true, action: '/api/upload' })
      await choose(wrapper, [
        makeFile('a.png'),
      ])
      const request = requests[0]!
      request.upload.onprogress?.({ lengthComputable: false, loaded: 5, total: 0 })
      await nextTick()
      expect(wrapper.find('.ud-upload__percent').text()).toBe('0%')
      request.onerror?.()
      await nextTick()
      expect(wrapper.find('.ud-upload__error').text()).toBe('Network error')
      wrapper.unmount()

      const second = mountUpload({ autoUpload: true, action: '/api/upload' })
      await choose(second, [
        makeFile('b.png'),
      ])
      requests[1]!.onload?.()
      await nextTick()
      const latest = second.emitted('update:modelValue')!.at(-1)?.[0] as Array<Record<string, unknown>>
      expect(latest.at(-1)!.status).toBe('success')
      expect(latest.at(-1)!.url).toBeUndefined()
    }
    finally {
      vi.unstubAllGlobals()
    }
  })

  it('handles a change event without files', async () => {
    const wrapper = mountUpload()
    const input = wrapper.find('.ud-upload__input')
    Object.defineProperty(input.element, 'files', { value: null, configurable: true })
    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])
  })

  it('renders default file icons, hover actions and previews without a viewer', async () => {
    const wrapper = mountUpload({
      showFileIcon: true,
      actionsOnHover: true,
      size: 'normal',
      modelValue: [
        entry('f1', 'a.pdf'),
        entry('f2', 'b.unknown'),
      ],
    })
    expect(wrapper.classes()).toContain('ud-upload--actions-hover')
    expect(wrapper.classes()).not.toContain('ud-upload--sm')
    expect(wrapper.findAll('.ud-upload__file-icon .ud-park')).toHaveLength(2)
    await wrapper.find('.ud-upload__file').trigger('click')
    expect(wrapper.emitted('preview')).toHaveLength(1)
    expect(wrapper.findComponent(ImageViewer).exists()).toBe(false)
    wrapper.unmount()

    const noUrl = mountUpload({
      listType: 'picture',
      previewable: true,
      modelValue: [
        entry('p', 'a.png'),
      ],
    })
    await noUrl.find('.ud-upload__file').trigger('click')
    expect(noUrl.emitted('preview')).toHaveLength(1)
    expect(noUrl.findComponent(ImageViewer).exists()).toBe(false)
  })

  it('does not upload files rejected by maxSize', async () => {
    const calls: string[] = []
    const wrapper = mountUpload({
      autoUpload: true,
      maxSize: 10,
      customRequest: (file: File) => {
        calls.push(file.name)
      },
    })
    await choose(wrapper, [
      makeFile('big.txt', 100),
      makeFile('ok.txt', 8),
    ])
    expect(calls).toEqual(['ok.txt'])
    const latest = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as Array<Record<string, unknown>>
    expect(latest.map(file => file.status)).toEqual(['error', 'uploading'])
  })
})
