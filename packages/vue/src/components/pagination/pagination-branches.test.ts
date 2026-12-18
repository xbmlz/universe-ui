// @vitest-environment jsdom
import { DoubleLeft, DoubleRight, More } from '@icon-park/vue-next'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { enUS } from '../../config'
import ParkIcon from '../../internal/park-icon.vue'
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

function moreButton(wrapper: ReturnType<typeof mountPagination>, kind: 'prev' | 'next') {
  const label = kind === 'next'
    ? enUS.pagination.nextPages(5)
    : enUS.pagination.previousPages(5)
  return wrapper.findAll('.ud-pagination__btn')
    .find(button => button.attributes('aria-label') === label)
}

describe('pagination branches', () => {
  it('resets a page below one when the page count changes', async () => {
    const wrapper = mountPagination({ page: 0 })
    await wrapper.setProps({ total: 500 })
    await nextTick()
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([1])
  })

  it('moves backward from the previous button', async () => {
    const wrapper = mountPagination({ page: 3 })
    const previous = wrapper.findAll('.ud-pagination__btn')
      .find(button => button.attributes('aria-label') === enUS.pagination.previous)!
    await previous.trigger('click')
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([2])
  })

  it('hovers both pager more controls and jumps backward from the previous one', async () => {
    const wrapper = mountPagination({ page: 6, total: 200 })
    const prevMore = moreButton(wrapper, 'prev')!
    const nextMore = moreButton(wrapper, 'next')!
    expect(prevMore).toBeTruthy()
    expect(nextMore).toBeTruthy()

    await prevMore.trigger('pointerenter')
    expect(prevMore.findComponent(ParkIcon).props('icon')).toBe(DoubleLeft)
    await prevMore.trigger('pointerleave')
    expect(prevMore.findComponent(ParkIcon).props('icon')).toBe(More)

    await nextMore.trigger('pointerenter')
    expect(nextMore.findComponent(ParkIcon).props('icon')).toBe(DoubleRight)
    await nextMore.trigger('pointerleave')
    expect(nextMore.findComponent(ParkIcon).props('icon')).toBe(More)

    await prevMore.trigger('click')
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([1])
  })
})
