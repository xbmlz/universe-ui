// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Pagination from './Pagination.vue'

function mountPagination(props: Record<string, unknown> = {}) {
  return mount(Pagination, {
    props: {
      page: 1,
      pageSize: 10,
      total: 100,
      ...props,
    },
  })
}

function buttonByLabel(wrapper: ReturnType<typeof mountPagination>, label: string) {
  return wrapper.findAll('.ud-pagination__btn').find(button => button.attributes('aria-label') === label)
}

describe('pagination', () => {
  it('moves to the next page and disables the previous button on page one', async () => {
    const wrapper = mountPagination()
    const previous = wrapper.find('.ud-pagination__btn[disabled]')
    expect(previous.exists()).toBe(true)

    const next = wrapper.findAll('.ud-pagination__btn').at(-1)!
    await next.trigger('click')
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([2])
  })

  it('jumps to a clicked page number', async () => {
    const wrapper = mountPagination()
    const pageButton = wrapper.findAll('.ud-pagination__btn').find(button => button.text() === '3')
    expect(pageButton).toBeTruthy()
    await pageButton!.trigger('click')
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([3])
  })

  it('disables the next button on the last page', () => {
    const wrapper = mountPagination({ page: 3, total: 30 })
    const next = wrapper.findAll('.ud-pagination__btn').at(-1)!
    expect((next.element as HTMLButtonElement).disabled).toBe(true)
  })
})
