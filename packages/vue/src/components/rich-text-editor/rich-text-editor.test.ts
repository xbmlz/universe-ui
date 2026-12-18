// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import RichTextEditor from './RichTextEditor.vue'

let execCommand: ReturnType<typeof vi.fn>

beforeEach(() => {
  execCommand = vi.fn()
  Object.defineProperty(document, 'execCommand', {
    configurable: true,
    writable: true,
    value: execCommand,
  })
})

afterEach(() => {
  delete (document as Partial<Document>).execCommand
  vi.restoreAllMocks()
})

describe('rich text editor', () => {
  it('renders the model as editable HTML and syncs input', async () => {
    const wrapper = mount(RichTextEditor, {
      props: { modelValue: '<p>Hello</p>', label: '正文' },
    })
    const editor = wrapper.find('.ud-rte__editor')
    expect(editor.attributes('contenteditable')).toBe('true')
    expect(editor.attributes('role')).toBe('textbox')
    expect(editor.element.innerHTML).toBe('<p>Hello</p>')
    expect(editor.attributes('data-placeholder')).toBe('Write something…')
    expect(wrapper.findAll('.ud-rte__tool').length).toBe(15)

    editor.element.innerHTML = '<p>Hello world</p>'
    await editor.trigger('input')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['<p>Hello world</p>'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['<p>Hello world</p>'])
  })

  it('updates the editor when the model changes externally', async () => {
    const wrapper = mount(RichTextEditor, {
      props: { modelValue: '<p>Old</p>' },
    })
    await wrapper.setProps({ modelValue: '<p>New</p>' })
    expect(wrapper.find('.ud-rte__editor').element.innerHTML).toBe('<p>New</p>')
  })

  it('runs toolbar commands', async () => {
    const wrapper = mount(RichTextEditor, {
      props: { modelValue: '<p>Text</p>' },
    })
    const bold = wrapper.findAll('.ud-rte__tool')[0]!
    await bold.trigger('click')
    expect(execCommand).toHaveBeenCalledWith('bold', false, undefined)
    await wrapper.findAll('.ud-rte__tool')[4]!.trigger('click')
    expect(execCommand).toHaveBeenCalledWith('formatBlock', false, 'h1')
  })

  it('disables editing and commands for readonly and disabled states', async () => {
    const wrapper = mount(RichTextEditor, {
      props: { modelValue: '<p>Text</p>', readonly: true },
    })
    expect(wrapper.find('.ud-rte__editor').attributes('contenteditable')).toBe('false')
    expect(wrapper.findAll('.ud-rte__tool')[0]!.attributes('disabled')).toBeDefined()
    await wrapper.findAll('.ud-rte__tool')[0]!.trigger('click')
    expect(execCommand).not.toHaveBeenCalled()

    await wrapper.setProps({ readonly: false, disabled: true })
    expect(wrapper.classes()).toContain('ud-rte--disabled')
    expect(wrapper.find('.ud-rte__editor').attributes('aria-disabled')).toBe('true')
  })

  it('omits the toolbar and exposes clear and focus', async () => {
    const wrapper = mount(RichTextEditor, {
      props: { toolbar: false, modelValue: '<p>Text</p>' },
      attachTo: document.body,
    })
    expect(wrapper.find('.ud-rte__toolbar').exists()).toBe(false)
    const exposed = wrapper.vm as unknown as { clear: () => void, focus: () => void }
    exposed.clear()
    expect(wrapper.find('.ud-rte__editor').element.innerHTML).toBe('')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([''])
    exposed.focus()
    expect(document.activeElement).toBe(wrapper.find('.ud-rte__editor').element)
    wrapper.unmount()
  })
})
