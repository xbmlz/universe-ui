// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Calendar from './Calendar.vue'

describe('calendar', () => {
  it('renders the month grid, weekdays and selected date', () => {
    const wrapper = mount(Calendar, {
      props: { modelValue: '2026/03/15' },
    })
    expect(wrapper.find('.ud-calendar__title').text()).toContain('2026')
    expect(wrapper.findAll('.ud-calendar__weekday')).toHaveLength(7)
    expect(wrapper.findAll('.ud-calendar__cell')).toHaveLength(42)
    const selected = wrapper.find('.ud-calendar__cell.is-selected')
    expect(selected.text()).toBe('15')
    expect(selected.attributes('aria-selected')).toBe('true')
  })

  it('emits date changes and month navigation', async () => {
    const wrapper = mount(Calendar, {
      props: { modelValue: '2026/03/15' },
    })
    const cell = wrapper.findAll('.ud-calendar__cell')[10]!
    await cell.trigger('click')
    const value = wrapper.emitted('update:modelValue')?.at(-1)?.[0]
    expect(value).toMatch(/^2026\/03\/\d{2}$/)
    expect(wrapper.emitted('change')?.at(-1)).toEqual([value])

    await wrapper.find('[aria-label="Previous month"]').trigger('click')
    expect(wrapper.emitted('monthChange')?.at(-1)).toEqual(['2026/02'])
  })

  it('sets today on the today button', async () => {
    const wrapper = mount(Calendar, {
      props: { modelValue: '2026/03/15', weekStartsOn: 1 },
    })
    await wrapper.find('.ud-calendar__today').trigger('click')
    expect(wrapper.emitted('change')).toHaveLength(1)
    expect(wrapper.emitted('change')?.at(-1)?.[0]).toMatch(/^\d{4}\/\d{2}\/\d{2}$/)
  })
})
