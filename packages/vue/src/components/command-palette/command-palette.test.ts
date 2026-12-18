// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import CommandPalette from './CommandPalette.vue'

const items = [
  {
    key: 'open',
    label: 'Open file',
    group: 'File',
    shortcut: '⌘O',
  },
  {
    key: 'save',
    label: 'Save file',
    group: 'File',
    description: 'Save current document',
    shortcut: '⌘S',
  },
  {
    key: 'disabled',
    label: 'Delete workspace',
    group: 'File',
    disabled: true,
  },
  {
    key: 'theme',
    label: 'Change theme',
    group: 'View',
    keywords: ['dark', 'appearance'],
  },
]

function mountPalette(props = {}) {
  return mount(CommandPalette, {
    props: {
      items,
      open: true,
      teleport: false,
      ...props,
    },
    attachTo: document.body,
  })
}

describe('command palette', () => {
  it('renders grouped commands and filters by query', async () => {
    const wrapper = mountPalette()
    expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
    expect(wrapper.findAll('.ud-command-palette__group-label').map(item => item.text())).toEqual(['File', 'View'])
    expect(wrapper.findAll('[role="option"]')).toHaveLength(4)
    expect(wrapper.find('.ud-command-palette__shortcut').text()).toBe('⌘O')

    await wrapper.find('input').setValue('theme')
    expect(wrapper.findAll('[role="option"]')).toHaveLength(1)
    expect(wrapper.findAll('[role="option"]')[0]!.text()).toContain('Change theme')

    await wrapper.find('input').setValue('dark')
    expect(wrapper.findAll('[role="option"]')).toHaveLength(1)

    await wrapper.find('input').setValue('missing')
    expect(wrapper.find('.ud-command-palette__empty').text()).toBe('No commands found')
    wrapper.unmount()
  })

  it('supports keyboard navigation and selects with Enter', async () => {
    const wrapper = mountPalette()
    const input = wrapper.find('input')
    expect(input.attributes('aria-activedescendant')).toContain('option-0')
    await input.trigger('keydown', { key: 'ArrowDown' })
    expect(input.attributes('aria-activedescendant')).toContain('option-1')
    await input.trigger('keydown', { key: 'ArrowDown' })
    expect(input.attributes('aria-activedescendant')).toContain('option-3')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('select')?.at(-1)?.[0]).toEqual(items[3])
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('closes on Escape, mask click, and selects on click', async () => {
    const wrapper = mountPalette()
    await wrapper.find('input').trigger('keydown', { key: 'Escape' })
    expect(wrapper.emitted('close')).toHaveLength(1)
    wrapper.unmount()

    const clickWrapper = mountPalette()
    await clickWrapper.find('.ud-command-palette__mask').trigger('click')
    expect(clickWrapper.emitted('close')).toHaveLength(1)
    clickWrapper.unmount()

    const selectWrapper = mountPalette({ closeOnSelect: false })
    await selectWrapper.findAll('[role="option"]')[0]!.trigger('click')
    expect(selectWrapper.emitted('select')?.at(-1)?.[0]).toEqual(items[0])
    expect(selectWrapper.emitted('close')).toBeUndefined()
    selectWrapper.unmount()
  })

  it('supports a custom filter and disabled options', async () => {
    const wrapper = mountPalette({
      filter: (item: typeof items[number], query: string) => item.key.startsWith(query),
    })
    await wrapper.find('input').setValue('sa')
    expect(wrapper.findAll('[role="option"]')).toHaveLength(1)
    expect(wrapper.findAll('[role="option"]')[0]!.text()).toContain('Save file')

    await wrapper.find('input').setValue('')
    const disabled = wrapper.findAll('[role="option"]')[2]!
    await disabled.trigger('click')
    expect(wrapper.emitted('select')).toBeUndefined()
    wrapper.unmount()
  })

  it('restores focus and unlocks scrolling after closing', async () => {
    const trigger = document.createElement('button')
    document.body.appendChild(trigger)
    trigger.focus()
    const wrapper = mountPalette()
    expect(document.documentElement.style.overflow).toBe('hidden')
    await wrapper.setProps({ open: false })
    expect(document.documentElement.style.overflow).toBe('')
    expect(document.activeElement).toBe(trigger)
    trigger.remove()
    wrapper.unmount()
  })
})
