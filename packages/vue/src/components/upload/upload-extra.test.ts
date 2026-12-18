// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Upload from './Upload.vue'

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

function makeFile(name: string, size = 8) {
  return new File([
    'a'.repeat(size),
  ], name)
}

function mountUpload(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  return mount(Upload, {
    props: {
      modelValue: [],
      autoUpload: false,
      ...props,
    },
    slots,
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

describe('upload extras', () => {
  it('renders the plain button when drag is disabled and shows an empty state', () => {
    const wrapper = mountUpload({ drag: false, buttonText: '上传文件', emptyText: '暂无文件' })
    expect(wrapper.find('.ud-upload__drop').exists()).toBe(false)
    expect(wrapper.find('.ud-upload__button').text()).toBe('上传文件')
    expect(wrapper.find('.ud-upload__empty').text()).toBe('暂无文件')
  })

  it('opens the native input from the button and drop zone', async () => {
    const wrapper = mountUpload({ drag: false })
    const input = wrapper.find('.ud-upload__input').element as HTMLInputElement
    const click = vi.spyOn(input, 'click').mockImplementation(() => {})
    await wrapper.find('.ud-upload__button').trigger('click')
    expect(click).toHaveBeenCalledTimes(1)

    const dropWrapper = mountUpload({ drag: true })
    const dropInput = dropWrapper.find('.ud-upload__input').element as HTMLInputElement
    const dropClick = vi.spyOn(dropInput, 'click').mockImplementation(() => {})
    await dropWrapper.find('.ud-upload__drop').trigger('click')
    await dropWrapper.find('.ud-upload__drop').trigger('keydown', { key: 'Enter' })
    await dropWrapper.find('.ud-upload__drop').trigger('keydown', { key: ' ' })
    expect(dropClick).toHaveBeenCalledTimes(3)
  })

  it('filters files by the accept list and counts only accepted files against maxCount', async () => {
    const wrapper = mountUpload({ accept: '.png', maxCount: 1 })
    await choose(wrapper, [
      makeFile('a.txt'),
      makeFile('b.png'),
      makeFile('c.png'),
    ])
    const latest = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as Array<Record<string, unknown>>
    expect(latest.map(file => file.name)).toEqual(['b.png'])
  })

  it('disables selection once maxCount is reached and says so', async () => {
    const wrapper = mountUpload({
      drag: true,
      maxCount: 1,
      modelValue: [
        entry('a', 'a.txt'),
      ],
    })
    expect(wrapper.find('.ud-upload').classes()).toContain('ud-upload--full')
    expect((wrapper.find('.ud-upload__input').element as HTMLInputElement).disabled).toBe(true)
    expect(wrapper.find('.ud-upload__drop').attributes('tabindex')).toBe('-1')
    expect(wrapper.find('.ud-upload__drop-text').text()).toBe('Upload limit reached')
    await wrapper.find('.ud-upload__drop').trigger('click')
  })

  it('runs a custom request and renders progress, then success', async () => {
    let captured: Record<string, unknown> | null = null
    const wrapper = mountUpload({
      autoUpload: true,
      customRequest: (_file: File, handlers: Record<string, (value?: unknown) => void>) => {
        captured = handlers
      },
      modelValue: [
        entry('u1', 'report.pdf'),
      ],
    })
    await wrapper.find('.ud-upload__retry').exists()
    // retry only renders on error rows; trigger upload through a new file instead.
    await choose(wrapper, [
      makeFile('photo.png'),
    ])
    expect(captured).toBeTruthy()
    const emit = wrapper.emitted('update:modelValue')!
    const uploading = emit.at(-1)?.[0] as Array<Record<string, unknown>>
    const last = uploading.find(file => file.name === 'photo.png')!
    expect(last.status).toBe('uploading')

    const handlers = captured as unknown as {
      onProgress: (value: number) => void
      onSuccess: (url?: string) => void
      onError: (message: string) => void
    }
    handlers.onProgress(40)
    await nextTick()
    expect(wrapper.find('.ud-upload__percent').text()).toContain('40%')
    handlers.onSuccess('https://cdn.example.com/photo.png')
    await nextTick()
    expect(wrapper.find('.ud-upload__progress').exists()).toBe(false)
    handlers.onError('boom')
    await nextTick()
    expect(wrapper.find('.ud-upload__error').text()).toBe('boom')
    expect(wrapper.find('.ud-upload__retry').exists()).toBe(true)
    // handlers.close isn't tested; ensure the catch-all does not throw.
  })

  it('uploads through XMLHttpRequest when an action is given', async () => {
    const requests: FakeXhr[] = []
    class FakeXhr {
      status = 200
      responseText = '{"url":"https://cdn.example.com/a.png"}'
      withCredentials = false
      upload = {} as { onprogress?: (event: { lengthComputable: boolean, loaded: number, total: number }) => void }
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      headers: Array<[string, string]> = []
      open(_method: string, _url: string) {}
      setRequestHeader(key: string, value: string) { this.headers.push([key, value]) }
      send() { requests.push(this) }
    }
    vi.stubGlobal('XMLHttpRequest', FakeXhr)
    try {
      const wrapper = mountUpload({
        autoUpload: true,
        action: '/api/upload',
        headers: { Authorization: 'Bearer x' },
        withCredentials: true,
        fieldName: 'attachment',
        responseUrl: body => JSON.parse(body).url,
      })
      await choose(wrapper, [
        makeFile('a.png'),
      ])
      expect(requests).toHaveLength(1)
      const request = requests[0]!
      expect(request.withCredentials).toBe(true)
      expect(request.headers).toEqual([
        ['Authorization', 'Bearer x'],
      ])

      request.upload.onprogress?.({ lengthComputable: true, loaded: 30, total: 100 })
      await nextTick()
      expect(wrapper.find('.ud-upload__percent').text()).toContain('30%')
      request.onload?.()
      await nextTick()
      const latest = wrapper.emitted('update:modelValue')!.at(-1)?.[0] as Array<Record<string, unknown>>
      expect(latest[0]!.status).toBe('success')
      expect(latest[0]!.url).toBe('https://cdn.example.com/a.png')
      expect(wrapper.find('.ud-upload__file').classes()).toContain('is-success')
    }
    finally {
      vi.unstubAllGlobals()
    }
  })

  it('marks the file as failed when the server responds with an error status', async () => {
    class FailingXhr {
      status = 500
      responseText = ''
      upload = {} as Record<string, unknown>
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      open() {}
      setRequestHeader() {}
      send() { setTimeout(() => this.onload?.(), 0) }
    }
    vi.stubGlobal('XMLHttpRequest', FailingXhr)
    try {
      const wrapper = mountUpload({ autoUpload: true, action: '/api/upload' })
      await choose(wrapper, [
        makeFile('b.png'),
      ])
      await vi.waitFor(() => {
        expect(wrapper.find('.ud-upload__error').text()).toContain('Upload failed (500)')
      })
    }
    finally {
      vi.unstubAllGlobals()
    }
  })

  it('completes immediately when no action or customRequest is set', async () => {
    const wrapper = mountUpload({ autoUpload: true })
    await choose(wrapper, [
      makeFile('c.png'),
    ])
    const latest = wrapper.emitted('update:modelValue')!.at(-1)?.[0] as Array<Record<string, unknown>>
    expect(latest[0]!.status).toBe('success')
    expect(latest[0]!.percent).toBe(100)
  })

  it('renders the picture list with an upload tile and emits preview', async () => {
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: vi.fn(() => 'blob:preview'),
      revokeObjectURL: vi.fn(),
    })
    const wrapper = mountUpload({
      listType: 'picture',
      showFileIcon: true,
      previewable: true,
      modelValue: [
        entry('p1', 'a.png', { url: 'https://cdn.example.com/a.png', status: 'success' }),
      ],
    })
    expect(wrapper.find('.ud-upload__list--picture').exists()).toBe(true)
    expect(wrapper.find('.ud-upload__thumb').attributes('src')).toBe('https://cdn.example.com/a.png')
    expect(wrapper.find('.ud-upload__tile').attributes('aria-label')).toBe('Choose file')
    await wrapper.find('.ud-upload__file').trigger('click')
    expect(wrapper.emitted('preview')).toHaveLength(1)
    wrapper.unmount()
  })

  it('shows file icons by extension and supports a custom icon slot', () => {
    const wrapper = mountUpload({
      showFileIcon: true,
      modelValue: [
        entry('f1', 'archive.zip'),
        entry('f2', 'notes.md'),
        entry('f3', 'unknown.xyz'),
      ],
    }, {
      'file-icon': (props: { file: { name: string } }) => h('i', { class: 'slot-icon' }, props.file.name),
    })
    expect(wrapper.findAll('.ud-upload__file-icon')).toHaveLength(3)
    expect(wrapper.findAll('.slot-icon')).toHaveLength(3)
  })

  it('retries an errored file via the retry button', async () => {
    const calls: string[] = []
    const wrapper = mountUpload({
      autoUpload: false,
      customRequest: (file: File) => {
        calls.push(file.name)
      },
      modelValue: [
        entry('e1', 'bad.pdf', {
          status: 'error',
          error: 'boom',
          raw: makeFile('bad.pdf'),
        }),
      ],
    })
    await wrapper.find('.ud-upload__retry').trigger('click')
    expect(calls).toEqual(['bad.pdf'])
  })

  it('handles drag over and drop on the drop zone', async () => {
    const wrapper = mountUpload({ drag: true })
    const drop = wrapper.find('.ud-upload__drop')
    const transfer = {
      types: ['Files'],
      files: [
        makeFile('drag.txt'),
      ],
    }
    await drop.trigger('dragover', { dataTransfer: transfer })
    expect(drop.classes()).toContain('is-dragging')
    await drop.trigger('drop', { dataTransfer: transfer })
    expect(drop.classes()).not.toContain('is-dragging')
    const latest = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as Array<Record<string, unknown>>
    expect(latest.map(file => file.name)).toEqual(['drag.txt'])
  })

  it('uses compact sizing and shows message and label', () => {
    const wrapper = mountUpload({
      size: 'small',
      label: '附件',
      required: true,
      message: '最多 3 个',
      tip: '支持 pdf',
      error: true,
    })
    expect(wrapper.find('.ud-upload').classes()).toContain('ud-upload--sm')
    expect(wrapper.find('.ud-upload').classes()).toContain('ud-upload--error')
    expect(wrapper.find('.ud-input__label').text()).toContain('附件')
    expect(wrapper.find('.ud-input__required').text()).toBe('*')
    expect(wrapper.find('.ud-input__message').text()).toBe('最多 3 个')
    expect(wrapper.find('.ud-upload__drop-hint').text()).toBe('支持 pdf')
  })
})
