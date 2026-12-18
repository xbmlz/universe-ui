import type { TransferItem, TransferRow } from './types'

function matches(item: TransferItem, query: string) {
  const text = query.trim().toLowerCase()
  return !text || item.label.toLowerCase().includes(text)
}

/** Everything that matches the search, whether or not it has been chosen yet. */
export function matchingItems(data: TransferItem[], query: string): TransferItem[] {
  return data.filter(item => matches(item, query))
}

/** The left list: everything that has not been moved, filtered by its own search. */
export function availableItems(data: TransferItem[], selected: string[], query: string): TransferItem[] {
  return data.filter(item => !selected.includes(item.key) && matches(item, query))
}

/** The right list: the chosen keys in their original order. */
export function chosenItems(data: TransferItem[], selected: string[]): TransferItem[] {
  return data.filter(item => selected.includes(item.key))
}

/**
 * Rows to draw on the left. Flat data keeps one row per item; a tree shows children
 * when the node is expanded, and a search always reveals the matching paths.
 */
export function flattenItems(data: TransferItem[], expanded: Set<string>, query: string): TransferRow[] {
  const text = query.trim().toLowerCase()
  const walkAll = (nodes: TransferItem[], depth: number): TransferRow[] => nodes.flatMap((item) => {
    const rows: TransferRow[] = [
      { item, depth },
    ]
    if (item.children?.length)
      rows.push(...walkAll(item.children, depth + 1))
    return rows
  })
  const walk = (nodes: TransferItem[], depth: number): TransferRow[] => nodes.flatMap((item) => {
    const children = item.children ?? []
    if (!text) {
      const rows: TransferRow[] = [
        { item, depth },
      ]
      if (children.length && expanded.has(item.key))
        rows.push(...walk(children, depth + 1))
      return rows
    }
    if (item.label.toLowerCase().includes(text))
      return walkAll([item], depth)
    const childRows = children.length
      ? walk(children, depth + 1)
      : []
    // The ancestor stays visible so the matched path can be followed.
    return childRows.length
      ? [
          { item, depth },
          ...childRows,
        ]
      : []
  })
  return walk(data, 0)
}

/** Every key in a subtree, the node included. */
export function collectTransferValues(item: TransferItem): string[] {
  return [
    item.key,
    ...(item.children ?? []).flatMap(child => collectTransferValues(child)),
  ]
}

/** The right list in the order the keys were chosen, used by sortable mode. */
export function orderedItems(data: TransferItem[], selected: string[]): TransferItem[] {
  return selected.flatMap((key) => {
    const item = data.find(entry => entry.key === key)
    return item
      ? [item]
      : []
  })
}

/** Adds the checked keys, keeping the original order of the data. */
export function moveRight(data: TransferItem[], selected: string[], checked: string[]): string[] {
  const order = data.map(item => item.key)
  return order.filter(key => selected.includes(key) || checked.includes(key))
}

/** Removes the checked keys from the chosen list. */
export function moveLeft(selected: string[], checked: string[]): string[] {
  return selected.filter(key => !checked.includes(key))
}

/** A header checkbox is checked when every visible, enabled row is checked. */
export function allChecked(items: TransferItem[], checked: string[]): boolean {
  const usable = items.filter(item => !item.disabled)
  return usable.length > 0 && usable.every(item => checked.includes(item.key))
}
