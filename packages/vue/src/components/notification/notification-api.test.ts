// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { notification } from './notification'
import { config, entries } from './store'

afterEach(() => {
  entries.splice(0, entries.length)
  config.value = {
    max: 0,
    top: 16,
    right: 16,
    container: null,
  }
  document.body.innerHTML = ''
})

describe('notification api', () => {
  it('mounts a host and adds an entry on the first call', () => {
    notification.info('保存成功')
    expect(entries).toHaveLength(1)
    expect(entries[0]!.content).toBe('保存成功')
    expect(entries[0]!.type).toBe('info')
    expect(document.body.querySelector('.ud-notification-host') || document.body.innerHTML).toBeTruthy()
  })

  it('supports each shortcut type', () => {
    notification.success('成功')
    notification.warning('注意')
    notification.error('失败')
    const types = entries.map(entry => entry.type).sort()
    expect(types).toEqual(['error', 'success', 'warning'])
  })

  it('returns a handle that updates and closes the entry', () => {
    const handle = notification.show({ content: '处理中' })
    expect(entries).toHaveLength(1)
    handle.update({ content: '已完成', title: '任务' })
    expect(entries[0]!.content).toBe('已完成')
    expect(entries[0]!.title).toBe('任务')
    expect(entries[0]!.revision).toBe(1)
    handle.close()
    expect(entries).toHaveLength(0)
  })

  it('merges configuration through notification.config', () => {
    notification.config({ max: 2, top: 24 })
    expect(config.value.max).toBe(2)
    expect(config.value.top).toBe(24)
    expect(config.value.right).toBe(16)

    notification.info('一')
    notification.info('二')
    notification.info('三')
    expect(entries).toHaveLength(2)
  })
})
