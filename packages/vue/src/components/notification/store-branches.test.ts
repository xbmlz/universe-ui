import { beforeEach, describe, expect, it } from 'vitest'
import { add, config, entries, remove, update } from './store'

beforeEach(() => {
  entries.splice(0, entries.length)
  config.value = {
    max: 0,
    top: 16,
    right: 16,
    container: null,
  }
})

describe('notification store branches', () => {
  it('ignores updates and removals for unknown ids', () => {
    expect(() => update(999, { content: 'next' })).not.toThrow()
    expect(() => remove(999)).not.toThrow()
    expect(entries).toHaveLength(0)
  })

  it('uses a zero duration for actions and keeps an explicit duration on update', () => {
    const actions = add({
      content: '带操作',
      actions: [
        { text: '撤销' },
      ],
    })
    expect(entries[0]!.duration).toBe(0)
    remove(actions)

    const id = add({ content: '计时', duration: 1500 })
    update(id, { title: '标题' })
    expect(entries[0]!.duration).toBe(1500)
    expect(entries[0]!.title).toBe('标题')
    expect(entries[0]!.revision).toBe(1)
    update(id, { duration: 2000 })
    expect(entries[0]!.duration).toBe(2000)
    expect(entries[0]!.revision).toBe(2)
  })

  it('trims to the newest entries when max is set', () => {
    config.value = {
      max: 1,
      top: 16,
      right: 16,
      container: null,
    }
    const first = add({ content: '旧' })
    const second = add({ content: '新' })
    expect(entries.map(entry => entry.id)).toEqual([second])
    remove(first)
    expect(entries.map(entry => entry.id)).toEqual([second])
  })
})
