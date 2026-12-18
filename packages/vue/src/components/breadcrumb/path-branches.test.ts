import { describe, expect, it } from 'vitest'
import { hiddenCrumbs, visibleCrumbs } from './path'

describe('breadcrumb path branches', () => {
  it('returns no visible crumbs when a sparse list has no first entry', () => {
    const sparse: Array<{ label: string }> = []
    sparse[1] = { label: 'B' }
    sparse[2] = { label: 'C' }
    sparse[3] = { label: 'D' }
    expect(hiddenCrumbs(sparse, 1).map(item => item.label)).toEqual(['B'])
    expect(visibleCrumbs(sparse, 1)).toEqual([])
  })

  it('clamps a negative hidden count to zero', () => {
    const items = [
      { label: 'A' },
      { label: 'B' },
      { label: 'C' },
    ]
    expect(hiddenCrumbs(items, -1)).toEqual([])
    expect(visibleCrumbs(items, -1).map(entry => entry.index)).toEqual([0, 1, 2])
  })
})
