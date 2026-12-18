// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import FormList from './FormList.vue'

function mountList(initial: Record<string, unknown>[]) {
  const rows = ref(initial)
  const Host = defineComponent({
    components: { FormList },
    setup: () => ({ rows }),
    template: `
      <FormList v-model="rows" add-text="Add row">
        <template #default="{ item, index }">
          <span class="row">{{ index }}:{{ item.name }}</span>
        </template>
      </FormList>
    `,
  })
  return {
    rows,
    wrapper: mount(Host),
  }
}

describe('formList', () => {
  it('adds an empty row when the add button is clicked', async () => {
    const { rows, wrapper } = mountList([
      { name: 'first' },
    ])
    expect(wrapper.findAll('.ud-form-list__row')).toHaveLength(1)
    await wrapper.find('.ud-form-list__add').trigger('click')
    expect(rows.value).toHaveLength(2)
    expect(wrapper.findAll('.ud-form-list__row')).toHaveLength(2)
  })

  it('removes the clicked row', async () => {
    const { rows, wrapper } = mountList([
      { name: 'a' },
      { name: 'b' },
    ])
    await wrapper.findAll('.ud-form-list__remove')[0]!.trigger('click')
    await nextTick()
    expect(rows.value).toEqual([
      { name: 'b' },
    ])
  })

  it('hides the add button once max is reached', async () => {
    const rows = ref([
      { name: 'a' },
    ])
    const Host = defineComponent({
      components: { FormList },
      setup: () => ({ rows }),
      template: '<FormList v-model="rows" :max="1" />',
    })
    const wrapper = mount(Host)
    expect(wrapper.find('.ud-form-list__add').exists()).toBe(false)
  })
})
