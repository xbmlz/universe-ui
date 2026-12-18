import { describe, expect, it } from 'vitest'
import { allChecked, availableItems, chosenItems, flattenItems, matchingItems, moveLeft, moveRight } from './state'

const data = [
  { key: 'a', label: '邮件' },
  { key: 'b', label: '短信', description: '每天一条' },
  { key: 'c', label: '站内信', disabled: true },
]

describe('matchingItems', () => {
  it('keeps every item that matches the search, chosen or not', () => {
    expect(matchingItems(data, '').map(item => item.key)).toEqual(['a', 'b', 'c'])
    expect(matchingItems(data, '短').map(item => item.key)).toEqual(['b'])
  })
})

describe('availableItems', () => {
  it('keeps only the keys that have not been moved', () => {
    expect(availableItems(data, ['a'], '').map(item => item.key)).toEqual(['b', 'c'])
  })

  it('filters by its own search', () => {
    expect(availableItems(data, [], '短').map(item => item.key)).toEqual(['b'])
    expect(availableItems(data, [], 'MAIL')).toEqual([])
  })
})

describe('chosenItems', () => {
  it('keeps the data order for the chosen keys', () => {
    expect(chosenItems(data, ['c', 'a']).map(item => item.key)).toEqual(['a', 'c'])
  })
})

describe('flattenItems', () => {
  const tree = [
    {
      key: 'rd',
      label: '研发部',
      children: [
        { key: 'fe', label: '前端组' },
        { key: 'be', label: '后端组' },
      ],
    },
    { key: 'mkt', label: '市场部' },
  ]

  it('keeps flat data as one row each', () => {
    expect(flattenItems(data, new Set(), '').map(row => row.item.key)).toEqual(['a', 'b', 'c'])
    expect(flattenItems(data, new Set(), '').every(row => row.depth === 0)).toBe(true)
  })

  it('hides children until their parent is expanded', () => {
    expect(flattenItems(tree, new Set(), '').map(row => row.item.key)).toEqual(['rd', 'mkt'])
    const rows = flattenItems(tree, new Set(['rd']), '')
    expect(rows.map(row => row.item.key)).toEqual(['rd', 'fe', 'be', 'mkt'])
    expect(rows.find(row => row.item.key === 'fe')?.depth).toBe(1)
  })

  it('reveals matching paths while searching', () => {
    const rows = flattenItems(tree, new Set(), '后端')
    expect(rows.map(row => row.item.key)).toEqual(['rd', 'be'])
    expect(rows[1]?.depth).toBe(1)
  })

  it('shows the children of a matching parent', () => {
    const rows = flattenItems(tree, new Set(), '研发')
    expect(rows.map(row => row.item.key)).toEqual(['rd', 'fe', 'be'])
  })
})

describe('moveRight', () => {
  it('adds the checked keys in the data order', () => {
    expect(moveRight(data, ['c'], ['a'])).toEqual(['a', 'c'])
  })

  it('ignores checked keys that are already chosen', () => {
    expect(moveRight(data, ['a'], ['a'])).toEqual(['a'])
  })
})

describe('moveLeft', () => {
  it('removes the checked keys', () => {
    expect(moveLeft(['a', 'b', 'c'], ['a', 'c'])).toEqual(['b'])
  })
})

describe('allChecked', () => {
  it('needs every enabled visible row checked', () => {
    expect(allChecked(data, ['a'])).toBe(false)
    expect(allChecked(data, ['a', 'b'])).toBe(true)
    expect(allChecked(data, ['a', 'b', 'c'])).toBe(true)
    expect(allChecked([], [])).toBe(false)
  })
})
