import { describe, expect, it } from 'vitest'
import { zhCN } from './zh-CN'

describe('zh-CN locale functions', () => {
  it('formats every interpolated message', () => {
    expect(zhCN.inputChars.digit(2)).toBe('第 2 位')
    expect(zhCN.select.remove('选项')).toBe('移除选项')
    expect(zhCN.pagination.total(12)).toBe('共 12 条')
    expect(zhCN.pagination.perPage(20)).toBe('每页 20 条')
    expect(zhCN.pagination.nextPages(3)).toBe('后 3 页')
    expect(zhCN.pagination.previousPages(3)).toBe('前 3 页')
    expect(zhCN.upload.remove('a.txt')).toBe('移除a.txt')
    expect(zhCN.colorPicker.recentlyUsed('#fff')).toBe('最近使用 #fff')
    expect(zhCN.timeline.collapsed(2)).toBe('已收起 2 个节点')
    expect(zhCN.timeline.count(2)).toBe('2 个节点')
    expect(zhCN.rate.star(3)).toBe('3 星')
    expect(zhCN.transfer.remove('文件')).toBe('移除文件')
    expect(zhCN.avatar.more(5)).toBe('还有 5 个')
  })
})
