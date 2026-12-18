// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Select from './Select.vue'

vi.stubGlobal('ResizeObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
})

if (!Element.prototype.scrollIntoView)
  Element.prototype.scrollIntoView = () => {}

const options = [
  { value: 'a', label: '邮件' },
  { value: 'b', label: '短信', disabled: true },
  { value: 'c', label: '站内信' },
]

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

function mountSelect(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Select, {
    props: {
      options,
      modelValue: null,
      ...props,
    },
    slots,
    attachTo: document.body,
  })
  mounted.push(wrapper)
  return wrapper
}

function optionsInMenu() {
  return Array.from(document.body.querySelectorAll<HTMLElement>('.ud-select__option'))
}

async function openMenu(wrapper: ReturnType<typeof mountSelect>) {
  await wrapper.find('.ud-select__trigger').trigger('click')
  await nextTick()
  await nextTick()
}

describe('select extras', () => {
  it('moves the active option with the arrow keys, skipping disabled options', async () => {
    const wrapper = mountSelect()
    const trigger = wrapper.find('.ud-select__trigger')
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(optionsInMenu()).toHaveLength(3)
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(optionsInMenu()[2]!.classList.contains('is-active')).toBe(true)
    await trigger.trigger('keydown', { key: 'ArrowUp' })
    await nextTick()
    expect(optionsInMenu()[0]!.classList.contains('is-active')).toBe(true)
    await trigger.trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['a'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['a'])
  })

  it('closes the menu on Enter select and on Escape', async () => {
    const wrapper = mountSelect()
    const trigger = wrapper.find('.ud-select__trigger')
    await trigger.trigger('keydown', { key: 'Enter' })
    await nextTick()
    await nextTick()
    expect(optionsInMenu()).toHaveLength(3)
    await trigger.trigger('keydown', { key: 'Escape' })
    await nextTick()
    await nextTick()
    expect(optionsInMenu()).toHaveLength(0)
    expect(wrapper.emitted('visibleChange')?.at(-1)).toEqual([false])
  })

  it('toggles multiple values and renders removable tags', async () => {
    const wrapper = mountSelect({
      multiple: true,
      modelValue: ['a'],
    })
    expect(wrapper.findAll('.ud-select__tag-label').map(tag => tag.text())).toEqual(['邮件'])
    await wrapper.find('.ud-select__tag-remove').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([[]])

    const other = mountSelect({ multiple: true, modelValue: [] })
    await openMenu(other)
    optionsInMenu()[2]!.click()
    await nextTick()
    expect(other.emitted('update:modelValue')?.at(-1)).toEqual([
      ['c'],
    ])
    expect(optionsInMenu()).toHaveLength(3)

    optionsInMenu()[2]!.click()
    await nextTick()
    expect(other.emitted('update:modelValue')?.at(-1)).toEqual([[]])
  })

  it('collapses tags beyond maxTagCount into a +N chip', () => {
    const wrapper = mountSelect({
      multiple: true,
      maxTagCount: 1,
      modelValue: ['a', 'c'],
    })
    expect(wrapper.find('.ud-select__more').text()).toContain('+1')
    expect(wrapper.find('.ud-select__more-pop').text()).toContain('站内信')
    expect(wrapper.find('.ud-select').classes()).toContain('ud-select--collapsed')
  })

  it('shows custom empty and no-result texts while filtering', async () => {
    const wrapper = mountSelect({
      filterable: true,
      emptyText: '暂无选项',
      noResultText: '无匹配',
    })
    await openMenu(wrapper)
    const input = wrapper.find('.ud-select__search')
    await input.setValue('邮')
    await nextTick()
    expect(optionsInMenu()).toHaveLength(1)
    expect(document.body.querySelector('.ud-select__match')?.textContent).toBe('邮')

    await input.setValue('zzz')
    await nextTick()
    expect(optionsInMenu()).toHaveLength(0)
    expect(document.body.querySelector('.ud-select__empty')?.textContent?.trim()).toBe('无匹配')
    await wrapper.find('.ud-select__clear').trigger('click')
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(wrapper.emitted('change')?.at(-1)).toEqual([null])
  })

  it('shows the empty text when there are no options and a spinner while loading', () => {
    const empty = mountSelect({ options: [], emptyText: '暂无选项' })
    empty.find('.ud-select__trigger').trigger('click')
    return nextTick().then(async () => {
      await nextTick()
      expect(document.body.querySelector('.ud-select__empty')?.textContent?.trim()).toBe('暂无选项')
      const loading = mountSelect({ loading: true })
      await openMenu(loading)
      expect(document.body.querySelector('.ud-select__loading')).toBeTruthy()
    })
  })

  it('ignores disabled and readonly selects', async () => {
    const disabled = mountSelect({ disabled: true })
    await disabled.find('.ud-select__trigger').trigger('click')
    await nextTick()
    expect(optionsInMenu()).toHaveLength(0)
    expect(disabled.find('.ud-select__trigger').attributes('tabindex')).toBe('-1')
    expect(disabled.find('.ud-select__trigger').attributes('aria-disabled')).toBe('true')

    const readonly = mountSelect({ readonly: true })
    await readonly.find('.ud-select__trigger').trigger('click')
    await nextTick()
    expect(optionsInMenu()).toHaveLength(0)
  })

  it('closes on an outside pointerdown', async () => {
    const wrapper = mountSelect()
    await openMenu(wrapper)
    expect(optionsInMenu()).toHaveLength(3)
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    await nextTick()
    expect(optionsInMenu()).toHaveLength(0)
  })

  it('renders label, message, error and variant classes and exposes focus', async () => {
    const wrapper = mountSelect({
      label: '收件人',
      required: true,
      error: true,
      message: '请选择',
      variant: 'underline',
      modelValue: 'a',
      clearable: true,
    })
    expect(wrapper.find('.ud-input__label').text()).toContain('收件人')
    expect(wrapper.find('.ud-input__required').text()).toBe('*')
    expect(wrapper.find('.ud-select__message').text()).toBe('请选择')
    expect(wrapper.find('.ud-select').classes()).toContain('ud-select--underline')
    expect(wrapper.find('.ud-select__trigger').attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('.ud-select__single').text()).toBe('邮件')
    ;(wrapper.vm as unknown as { focus: () => void }).focus()
    expect(document.activeElement).toBe(wrapper.find('.ud-select__trigger').element)

    await wrapper.find('.ud-select__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])
    expect(wrapper.emitted('clear')).toHaveLength(1)
  })

  it('supports option, suffix and menu-footer slots and falls back to the raw value for unknown options', async () => {
    const wrapper = mountSelect({
      modelValue: 'unknown',
    }, {
      'suffix': () => h('i', { class: 'suffix-icon' }),
      'option': ({ option }: { option: { label: string } }) => h('span', { class: 'option-slot' }, `#${option.label}`),
      'menu-footer': () => h('div', { class: 'menu-footer' }, '底部'),
    })
    expect(wrapper.find('.ud-select__single').text()).toBe('unknown')
    expect(wrapper.find('.suffix-icon').exists()).toBe(true)
    await openMenu(wrapper)
    expect(document.body.querySelectorAll('.option-slot')).toHaveLength(3)
    expect(document.body.querySelector('.menu-footer')?.textContent).toBe('底部')
  })
})
