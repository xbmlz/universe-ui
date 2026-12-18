<script setup lang="ts">
import type { ColumnDef, SortingState, Updater } from '@tanstack/vue-table'
import type { TableColumn, TableRow, TableSize } from './types'
import { Down, Drag, Right, Up } from '@icon-park/vue-next'
import { coreFeatures, createSortedRowModel, rowSortingFeature, sortFn_alphanumeric, sortFn_datetime, sortFn_text, useTable } from '@tanstack/vue-table'
import { computed, shallowRef } from 'vue'
import CheckBox from '../../internal/check-box.vue'
import ParkIcon from '../../internal/park-icon.vue'

/*
 * Specified in table.md: header text is 14px Medium in N600, body text 14px Regular,
 * the three row sizes use 8 / 12 / 16px vertical padding, borders and stripes are
 * optional, and a sortable column cycles ascending, descending, then back to the
 * original order with only one column sorted at a time. Infinite nesting of header
 * levels uses a centered group header. Row hover follows the table setting.
 */
const {
  data,
  columns,
  size = 'default',
  bordered = false,
  striped = false,
  selectable = false,
  rowKey = 'id',
  tree = false,
  expandable = false,
  groupBy,
  rowSortable = false,
  columnSortable = false,
  summaryPosition = 'bottom',
  height,
  emptyText = 'No data',
} = defineProps<{
  data: TableRow[]
  columns: TableColumn[]
  size?: TableSize
  bordered?: boolean
  striped?: boolean
  /** Shows the 40px selection column and the batch bar. */
  selectable?: boolean
  /** Field that identifies a row for selection. */
  rowKey?: string
  /** Rows carry `children`; the first column grows an expand toggle and indentation. */
  tree?: boolean
  /** Shows the 28px expand column; the `expand` slot fills the nested row. */
  expandable?: boolean
  /** Column key to aggregate rows by; each group renders a collapsible group row. */
  groupBy?: string
  /** Drag handle on each row; the parent reorders its data on `rowMove`. */
  rowSortable?: boolean
  /** Drag handle on each header; the parent reorders its columns on `columnMove`. */
  columnSortable?: boolean
  /** Where the `summary` slot row sits. */
  summaryPosition?: 'top' | 'bottom'
  /** Caps the table height; the body scrolls inside and the header stays pinned. */
  height?: number | string
  emptyText?: string
}>()

const emit = defineEmits<{
  /** The active sort column changed; direction is null when sorting is cleared. */
  sortChange: [key: string | null, direction: 'asc' | 'desc' | null]
  /** A dragged row was dropped on another one; the parent reorders `data`. */
  rowMove: [from: string, to: string]
  /** A dragged column was dropped on another one; the parent reorders `columns`. */
  columnMove: [from: string, to: string]
}>()

const sorting = shallowRef<SortingState>([])
const selected = defineModel<string[]>('selected', {
  default: () => [],
})
const expandedKeys = shallowRef<Set<string>>(new Set())

interface FlatRow {
  row: TableRow
  depth: number
}

function childrenOf(row: TableRow): TableRow[] {
  return Array.isArray(row.children)
    ? row.children as TableRow[]
    : []
}

function flattenRows(nodes: TableRow[], expanded: Set<string>, depth = 0): FlatRow[] {
  return nodes.flatMap((row) => {
    const children = childrenOf(row)
    const rows: FlatRow[] = [
      { row, depth },
    ]
    if (children.length && expanded.has(keyOf(row)))
      rows.push(...flattenRows(children, expanded, depth + 1))
    return rows
  })
}

const flatRows = computed(() => (tree
  ? flattenRows(data, expandedKeys.value)
  : data.map(row => ({
      row,
      depth: 0,
    }))))
const depthOf = computed(() => new Map(flatRows.value.map(item => [
  keyOf(item.row),
  item.depth,
])))
const firstColumnKey = computed(() => flattenColumns(columns)[0]?.key)

function isExpanded(key: string) {
  return expandedKeys.value.has(key)
}

function toggleExpand(key: string) {
  const next = new Set(expandedKeys.value)
  if (next.has(key))
    next.delete(key)
  else
    next.add(key)
  expandedKeys.value = next
}

const selectionWidth = computed(() => (selectable ? 40 : 0))
const expandWidth = computed(() => (expandable ? 28 : 0))
const dragWidth = computed(() => (rowSortable ? 24 : 0))
const draggingKey = shallowRef<string | null>(null)
const expandedRowKeys = shallowRef<Set<string>>(new Set())

function onRowDragStart(key: string, event: DragEvent) {
  draggingKey.value = key
  event.dataTransfer?.setData('text/plain', key)
  if (event.dataTransfer)
    event.dataTransfer.effectAllowed = 'move'
}

function onRowDrop(target: string) {
  const dragged = draggingKey.value
  draggingKey.value = null
  if (!dragged || dragged === target)
    return
  emit('rowMove', dragged, target)
}

const draggingColumnKey = shallowRef<string | null>(null)

function onColumnDragStart(key: string, event: DragEvent) {
  draggingColumnKey.value = key
  event.dataTransfer?.setData('text/plain', key)
  if (event.dataTransfer)
    event.dataTransfer.effectAllowed = 'move'
}

function onColumnDrop(target: string) {
  const dragged = draggingColumnKey.value
  draggingColumnKey.value = null
  if (!dragged || dragged === target)
    return
  emit('columnMove', dragged, target)
}

function isRowExpanded(key: string) {
  return expandedRowKeys.value.has(key)
}

function toggleRowExpand(key: string) {
  const next = new Set(expandedRowKeys.value)
  if (next.has(key))
    next.delete(key)
  else
    next.add(key)
  expandedRowKeys.value = next
}

function keyOf(row: TableRow): string {
  return String(row[rowKey] ?? '')
}

function toggleRow(key: string) {
  selected.value = selected.value.includes(key)
    ? selected.value.filter(item => item !== key)
    : [...selected.value, key]
}

function clearSelection() {
  selected.value = []
}

function toColumnDef(column: TableColumn): ColumnDef<any, TableRow> {
  if (column.children?.length) {
    return {
      id: column.key,
      header: column.label,
      columns: column.children.map(toColumnDef),
    }
  }
  return {
    id: column.key,
    accessorFn: (row: TableRow) => row[column.key],
    header: column.label,
    enableSorting: (column.sortable ?? false) && !tree,
    // table.md: the first click sorts ascending.
    sortDescFirst: false,
    meta: column,
  }
}

const columnDefs = computed(() => columns.map(toColumnDef))

function onSortingChange(updater: Updater<SortingState>) {
  const next = typeof updater === 'function'
    ? updater(sorting.value)
    : updater
  sorting.value = next
  const first = next[0]
  emit('sortChange', first?.id ?? null, first
    ? (first.desc
        ? 'desc'
        : 'asc')
    : null)
}

const table = useTable({
  features: {
    ...coreFeatures,
    rowSortingFeature,
    sortedRowModel: createSortedRowModel(),
    sortFns: {
      alphanumeric: sortFn_alphanumeric,
      datetime: sortFn_datetime,
      text: sortFn_text,
    },
  },
  data: computed(() => flatRows.value.map(item => item.row)),
  columns: columnDefs,
  state: computed(() => ({ sorting: sorting.value })),
  onSortingChange,
} as any)

const visibleKeys = computed(() => table.getRowModel().rows.map(row => keyOf(row.original)))
const allSelected = computed(() => visibleKeys.value.length > 0 && visibleKeys.value.every(key => selected.value.includes(key)))
const someSelected = computed(() => !allSelected.value && visibleKeys.value.some(key => selected.value.includes(key)))

const collapsedGroups = shallowRef<Set<string>>(new Set())

type DisplayItem
  = | { kind: 'row', row: (typeof table.getRowModel)['rows'][number] }
    | { kind: 'group', value: string, count: number }

/** table.md: a grouped table aggregates one column and each group row toggles its rows. */
const displayItems = computed<DisplayItem[]>(() => {
  const rows = table.getRowModel().rows
  if (!groupBy) {
    return rows.map(row => ({
      kind: 'row' as const,
      row,
    }))
  }
  const groups = new Map<string, typeof rows>()
  for (const row of rows) {
    const value = String(row.original[groupBy] ?? '')
    groups.set(value, [
      ...(groups.get(value) ?? []),
      row,
    ])
  }
  return [
    ...groups.entries(),
  ].flatMap(([value, groupRows]) => {
    const items: DisplayItem[] = [
      { kind: 'group', value, count: groupRows.length },
    ]
    if (!collapsedGroups.value.has(value))
      items.push(...groupRows.map(row => ({ kind: 'row' as const, row })))
    return items
  })
})

function isGroupCollapsed(value: string) {
  return collapsedGroups.value.has(value)
}

function toggleGroup(value: string) {
  const next = new Set(collapsedGroups.value)
  if (next.has(value))
    next.delete(value)
  else
    next.add(value)
  collapsedGroups.value = next
}

function toggleAll() {
  selected.value = allSelected.value
    ? selected.value.filter(key => !visibleKeys.value.includes(key))
    : [
        ...new Set([
          ...selected.value,
          ...visibleKeys.value,
        ]),
      ]
}

type MetaSource = {
  columnDef?: { meta?: unknown }
  column?: { columnDef?: { meta?: unknown } }
}

/** v9 exposes columnDef on both headers and their column; SSR may only carry one. */
function metaOf(source: MetaSource): TableColumn | undefined {
  const def = source.columnDef ?? source.column?.columnDef
  return def?.meta as TableColumn | undefined
}

function flattenColumns(items: TableColumn[]): TableColumn[] {
  return items.flatMap(column => (column.children?.length
    ? flattenColumns(column.children)
    : [column]))
}

function pxOf(width?: number | string): number {
  if (typeof width === 'number')
    return width
  if (typeof width === 'string')
    return Number.parseFloat(width) || 0
  return 0
}

/** Sticky offsets for fixed columns, measured from the nearest table edge. */
const fixedOffsets = computed(() => {
  const leaves = flattenColumns(columns)
  const left: Record<string, number> = {}
  // Selection, expand and drag columns sit at the left edge, so fixed-left columns start after them.
  let total = selectionWidth.value + expandWidth.value + dragWidth.value
  for (const column of leaves) {
    if (column.fixed === 'left') {
      left[column.key] = total
      total += pxOf(column.width)
    }
  }
  const right: Record<string, number> = {}
  total = 0
  for (const column of [...leaves].reverse()) {
    if (column.fixed === 'right') {
      right[column.key] = total
      total += pxOf(column.width)
    }
  }
  return { left, right }
})

/** The rightmost fixed-left / leftmost fixed-right cells get the lateral shadow. */
const fixedLeftEdgeKey = computed(() => flattenColumns(columns)
  .filter(column => column.fixed === 'left')
  .at(-1)
  ?.key)
const fixedRightEdgeKey = computed(() => flattenColumns(columns)
  .find(column => column.fixed === 'right')
  ?.key)

function fixedStyle(meta: TableColumn | undefined) {
  if (!meta)
    return {}
  if (meta.fixed === 'left')
    return { left: `${fixedOffsets.value.left[meta.key] ?? 0}px` }
  if (meta.fixed === 'right')
    return { right: `${fixedOffsets.value.right[meta.key] ?? 0}px` }
  return {}
}

function headerStyle(header: MetaSource) {
  const meta = metaOf(header)
  return {
    width: typeof meta?.width === 'number'
      ? `${meta.width}px`
      : meta?.width,
    minWidth: typeof meta?.minWidth === 'number'
      ? `${meta.minWidth}px`
      : meta?.minWidth,
    textAlign: meta?.align,
    ...fixedStyle(meta),
  }
}

function cellStyle(cell: MetaSource) {
  const meta = metaOf(cell)
  return {
    textAlign: meta?.align,
    ...fixedStyle(meta),
  }
}

function leafCount(items: TableColumn[]): number {
  return items.reduce((total, column) => total + (column.children?.length
    ? leafCount(column.children)
    : 1), 0)
}

const columnCount = computed(() => leafCount(columns))

const scrollable = computed(() => height !== undefined)
const rootStyle = computed(() => (height === undefined
  ? {}
  : {
      height: typeof height === 'number'
        ? `${height}px`
        : height,
    }))

function toggleSort(header: { column: { getCanSort: () => boolean, getToggleSortingHandler: () => ((event: unknown) => void) | undefined } }, event: MouseEvent) {
  if (!header.column.getCanSort())
    return
  header.column.getToggleSortingHandler()?.(event)
}
</script>

<template>
  <div
    class="ud-table"
    :class="[
      `ud-table--${size}`,
      {
        'ud-table--bordered': bordered,
        'ud-table--striped': striped,
        'ud-table--scroll': scrollable,
      },
    ]"
    :style="rootStyle"
  >
    <table class="ud-table__table">
      <thead class="ud-table__head">
        <tr
          v-for="(group, groupIndex) in table.getHeaderGroups()"
          :key="group.id"
        >
          <!-- table.md: the selection column is 40px wide and sits at the far left. -->
          <th
            v-if="selectable && groupIndex === 0"
            class="ud-table__th ud-table__selection is-fixed-left"
            :rowspan="table.getHeaderGroups().length"
            :style="{ width: '40px', left: '0px' }"
          >
            <CheckBox
              :checked="allSelected"
              :indeterminate="someSelected"
              @click="toggleAll"
            />
          </th>
          <!-- table.md: the expand column is 28px and sits right of the selection column. -->
          <th
            v-if="expandable && groupIndex === 0"
            class="ud-table__th ud-table__expand"
            :rowspan="table.getHeaderGroups().length"
            :style="{ width: '28px' }"
          />
          <th
            v-if="rowSortable && groupIndex === 0"
            class="ud-table__th ud-table__drag-head"
            :rowspan="table.getHeaderGroups().length"
            :style="{ width: '24px' }"
          />
          <th
            v-for="header in group.headers"
            :key="header.id"
            class="ud-table__th"
            :class="{
              'is-sortable': header.column.getCanSort(),
              'is-sorted': header.column.getIsSorted(),
              'is-fixed-left': metaOf(header)?.fixed === 'left',
              'is-fixed-right': metaOf(header)?.fixed === 'right',
              'is-fixed-left-edge': metaOf(header)?.key === fixedLeftEdgeKey,
              'is-fixed-right-edge': metaOf(header)?.key === fixedRightEdgeKey,
              'is-dragging': draggingColumnKey === metaOf(header)?.key,
            }"
            :colspan="header.colSpan"
            :style="headerStyle(header)"
            @click="toggleSort(header, $event)"
            @dragover.prevent
            @drop.prevent="columnSortable && metaOf(header) && onColumnDrop(metaOf(header)!.key)"
          >
            <span
              v-if="!header.isPlaceholder"
              class="ud-table__th-content"
            >
              <!-- table.md: column drag shows a handle in the header on hover. -->
              <span
                v-if="columnSortable && metaOf(header)"
                class="ud-table__col-drag"
                draggable="true"
                :aria-hidden="true"
                @click.stop
                @dragstart="onColumnDragStart(metaOf(header)!.key, $event)"
                @dragend="draggingColumnKey = null"
              >
                <ParkIcon :icon="Drag" />
              </span>
              {{ header.column.columnDef.header }}
              <span
                v-if="header.column.getCanSort()"
                class="ud-table__sort"
              >
                <ParkIcon
                  :icon="Up"
                  :class="{ 'is-active': header.column.getIsSorted() === 'asc' }"
                />
                <ParkIcon
                  :icon="Down"
                  :class="{ 'is-active': header.column.getIsSorted() === 'desc' }"
                />
              </span>
            </span>
          </th>
        </tr>
        <tr
          v-if="summaryPosition === 'top' && $slots.summary"
          class="ud-table__summary-row"
        >
          <td :colspan="columnCount + (selectable ? 1 : 0) + (expandable ? 1 : 0)">
            <slot
              name="summary"
              :columns="columns"
              :data="data"
            />
          </td>
        </tr>
      </thead>
      <tbody class="ud-table__body">
        <template
          v-for="item in displayItems"
          :key="item.kind === 'group' ? item.value : item.row.id"
        >
          <tr
            v-if="item.kind === 'group'"
            class="ud-table__group"
            @click="toggleGroup(item.value)"
          >
            <td :colspan="columnCount + (selectable ? 1 : 0) + (expandable ? 1 : 0)">
              <span class="ud-table__group-toggle">
                <ParkIcon :icon="isGroupCollapsed(item.value) ? Right : Down" />
                <span class="ud-table__group-label">{{ item.value }}</span>
                <span class="ud-table__group-count">（{{ item.count }}）</span>
              </span>
            </td>
          </tr>
          <tr
            v-else
            class="ud-table__row"
            :class="{
              'is-expanded': (tree && isExpanded(keyOf(item.row.original)))
                || (expandable && isRowExpanded(keyOf(item.row.original))),
              'is-dragging': draggingKey === keyOf(item.row.original),
            }"
            @dragover.prevent
            @drop.prevent="onRowDrop(keyOf(item.row.original))"
          >
            <!-- table.md: a sortable row shows a drag handle on hover. -->
            <td
              v-if="rowSortable"
              class="ud-table__td ud-table__drag-cell"
              :style="{ width: '24px' }"
            >
              <span
                class="ud-table__drag"
                draggable="true"
                :aria-hidden="true"
                @dragstart="onRowDragStart(keyOf(item.row.original), $event)"
                @dragend="draggingKey = null"
              >
                <ParkIcon :icon="Drag" />
              </span>
            </td>
            <td
              v-if="selectable"
              class="ud-table__td ud-table__selection is-fixed-left"
              :style="{ width: '40px', left: '0px' }"
            >
              <CheckBox
                :checked="selected.includes(keyOf(item.row.original))"
                @click="toggleRow(keyOf(item.row.original))"
              />
            </td>
            <!-- table.md: the expand icon column sits right of the selection column. -->
            <td
              v-if="expandable"
              class="ud-table__td ud-table__expand"
              :style="{ width: '28px' }"
            >
              <button
                type="button"
                class="ud-table__expand-toggle"
                :aria-label="isRowExpanded(keyOf(item.row.original)) ? 'Collapse' : 'Expand'"
                @click="toggleRowExpand(keyOf(item.row.original))"
              >
                <ParkIcon :icon="isRowExpanded(keyOf(item.row.original)) ? Down : Right" />
              </button>
            </td>
            <td
              v-for="cell in item.row.getAllCells()"
              :key="cell.id"
              class="ud-table__td"
              :class="{
                'is-fixed-left': metaOf(cell)?.fixed === 'left',
                'is-fixed-right': metaOf(cell)?.fixed === 'right',
                'is-fixed-left-edge': metaOf(cell)?.key === fixedLeftEdgeKey,
                'is-fixed-right-edge': metaOf(cell)?.key === fixedRightEdgeKey,
              }"
              :style="cellStyle(cell)"
            >
              <!-- table.md: the tree toggle lives in the first column and indents by depth. -->
              <span
                v-if="tree && metaOf(cell)?.key === firstColumnKey"
                class="ud-table__tree"
                :style="{ paddingLeft: `${(depthOf.get(keyOf(item.row.original)) ?? 0) * 16}px` }"
              >
                <button
                  v-if="childrenOf(item.row.original).length"
                  type="button"
                  class="ud-table__tree-toggle"
                  @click.stop="toggleExpand(keyOf(item.row.original))"
                >
                  <ParkIcon :icon="isExpanded(keyOf(item.row.original)) ? Down : Right" />
                </button>
                <span
                  v-else
                  class="ud-table__tree-spacer"
                />
              </span>
              <slot
                name="cell"
                :row="item.row.original"
                :column="metaOf(cell)"
                :value="cell.getValue()"
                :index="item.row.index"
              >
                {{ cell.getValue() ?? '' }}
              </slot>
            </td>
          </tr>
          <tr
            v-if="expandable && item.kind === 'row' && isRowExpanded(keyOf(item.row.original))"
            class="ud-table__nested"
          >
            <td :colspan="columnCount + (selectable ? 1 : 0) + 1">
              <slot
                name="expand"
                :row="item.row.original"
              />
            </td>
          </tr>
        </template>
        <tr v-if="!table.getRowModel().rows.length">
          <td
            class="ud-table__empty"
            :colspan="columnCount"
          >
            {{ emptyText }}
          </td>
        </tr>
      </tbody>
      <tfoot v-if="summaryPosition === 'bottom' && $slots.summary">
        <tr class="ud-table__summary-row">
          <td :colspan="columnCount + (selectable ? 1 : 0) + (expandable ? 1 : 0)">
            <slot
              name="summary"
              :columns="columns"
              :data="data"
            />
          </td>
        </tr>
      </tfoot>
    </table>
    <!-- table.md: the batch bar slides out once rows are selected and sticks to the bottom. -->
    <div
      v-if="selectable && selected.length"
      class="ud-table__batch"
    >
      <span class="ud-table__batch-count">{{ selected.length }} selected</span>
      <slot
        name="batch"
        :selected="selected"
        :clear="clearSelection"
      />
      <button
        type="button"
        class="ud-table__batch-clear"
        @click="clearSelection"
      >
        Clear
      </button>
    </div>
  </div>
</template>
