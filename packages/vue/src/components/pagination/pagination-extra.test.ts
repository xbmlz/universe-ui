// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { enUS } from '../../config'
import Select from '../select/Select.vue'
import Pagination from './Pagination.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

function mountPagination(props: Record<string, unknown> = {}) {
  const wrapper = mount(Pagination, {
    props: {
      page: 1,
      pageSize: 10,
      total: 100,
      ...props,
    },
  })
  mounted.push(wrapper)
  return wrapper
}

function jumper(wrapper: ReturnType<typeof mountPagination>) {
  return wrapper.find('.ud-pagination__jump')
}

async function typeJump(wrapper: ReturnType<typeof mountPagination>, value: string) {
  const input = jumper(wrapper)
  input.element.value = value
  await input.trigger('input')
  await input.trigger('keydown', { key: 'enter' })
}

describe('pagination extras', () => {
  it('shows total, sizes and jumper according to size and explicit props', () => {
    const compact = mountPagination({ size: 'sm' })
    expect(compact.find('.ud-pagination__total').exists()).toBe(false)
    expect(compact.find('.ud-pagination__sizes').exists()).toBe(false)
    expect(compact.find('.ud-pagination__jumper').exists()).toBe(false)
    compact.unmount()

    const explicit = mountPagination({
      size: 'sm',
      showTotal: true,
      showSizes: true,
      showJumper: true,
    })
    expect(explicit.find('.ud-pagination__total').text()).toContain('100')
    expect(explicit.find('.ud-pagination__sizes').exists()).toBe(true)
    expect(explicit.find('.ud-pagination__jumper').exists()).toBe(true)
  })

  it('updates pageSize from the size selector', async () => {
    const wrapper = mountPagination()
    const select = wrapper.findComponent(Select)
    await select.vm.$emit('update:modelValue', '20')
    await nextTick()
    expect(wrapper.emitted('update:pageSize')?.at(-1)).toEqual([20])
  })

  it('commits valid jumper values, clamps high values and floors low values', async () => {
    const wrapper = mountPagination({ page: 3 })
    await typeJump(wrapper, '5')
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([5])

    await typeJump(wrapper, '99')
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([10])
    expect(jumper(wrapper).element.value).toBe('')

    await typeJump(wrapper, '0')
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([1])
  })

  it('ignores empty/disabld jumpers and widens the field for long drafts', async () => {
    const wrapper = mountPagination({ disabled: true })
    await typeJump(wrapper, '9')
    expect(wrapper.emitted('update:page')).toBeUndefined()
    expect(jumper(wrapper).element.disabled).toBe(true)
    wrapper.unmount()

    const empty = mountPagination()
    await typeJump(empty, '')
    expect(empty.emitted('update:page')).toBeUndefined()
    const input = jumper(empty)
    input.element.value = '1234'
    await input.trigger('input')
    expect(input.attributes('style')).toContain('width: 64px')
  })

  it('jumps five pages from the more control', async () => {
    const wrapper = mountPagination({ total: 200 })
    const nextMore = wrapper.findAll('.ud-pagination__btn')
      .find(button => button.attributes('aria-label') === enUS.pagination.nextPages(5))
    expect(nextMore).toBeTruthy()
    await nextMore!.trigger('click')
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([6])
  })

  it('clamps the current page when total shrinks', async () => {
    const wrapper = mountPagination({ page: 10, total: 100 })
    await wrapper.setProps({ total: 20 })
    await nextTick()
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([2])
  })

  it('does not change the page when already at the requested value or disabled', async () => {
    const wrapper = mountPagination({ page: 1 })
    const current = wrapper.findAll('.ud-pagination__btn').find(button => button.attributes('aria-current') === 'page')!
    await current.trigger('click')
    expect(wrapper.emitted('update:page')).toBeUndefined()
    wrapper.unmount()

    const disabled = mountPagination({ disabled: true })
    await disabled.findAll('.ud-pagination__btn')[1]!.trigger('click')
    expect(disabled.emitted('update:page')).toBeUndefined()
  })

  it('clears an uncommitted jumper draft after a page change', async () => {
    const wrapper = mountPagination()
    const input = jumper(wrapper)
    input.element.value = '2'
    await input.trigger('input')
    expect(input.element.value).toBe('2')
    await wrapper.findAll('.ud-pagination__btn').find(button => button.text() === '3')!.trigger('click')
    await nextTick()
    expect(input.element.value).toBe('')
  })
})
