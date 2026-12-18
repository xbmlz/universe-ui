<script setup lang="ts">
import type { NavMenuAction, NavMenuItem, NavMenuOrientation } from './types'
import { Down, Left, More, Right } from '@icon-park/vue-next'
import { useEventListener } from '@vueuse/core'
import { computed, nextTick, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../config'
import ParkIcon from '../../internal/park-icon.vue'
import { placePanel } from '../../internal/placement'
import { nextLayerZ } from '../dialog/scroll-lock'

/*
 * Specified in navigation-menu.md: the horizontal bar is 56px tall with 24px inline
 * padding, a 40px gap between the brand and the nav, 32px between the tabs, 16px
 * label text, a 3px selected indicator as wide as the label, and 320px as the widest
 * a label may get. The overflow "更多" menu and the dropdown follow Dropdown. Menu
 * padding and panel metrics are inferred from the side-nav figure.
 */
const {
  items,
  orientation = 'horizontal',
  autoOverflow = true,
  collapsible = false,
  defaultExpandedKeys = [],
  maxVisible,
  moreText,
  label,
} = defineProps<{
  items: NavMenuItem[]
  /** Horizontal web bar or vertical web/desktop navigation. */
  orientation?: NavMenuOrientation
  /** Collapse the horizontal bar to its first three items when the nav/action gap runs out. */
  autoOverflow?: boolean
  /** Shows the bottom collapse control on a vertical navigation. */
  collapsible?: boolean
  /** Vertically expanded branches at first render. */
  defaultExpandedKeys?: string[]
  maxVisible?: number
  moreText?: string
  label?: string
}>()

const emit = defineEmits<{
  action: [itemKey: string, actionKey: string]
}>()

const model = defineModel<string>({ default: '' })
const collapsed = defineModel<boolean>('collapsed', { default: false })
const locale = useLocale()
const resolvedMoreText = computed(() => moreText ?? locale.value.navigationMenu.more)
const showMoreText = computed(() => locale.value.navigationMenu.showMore)
const showLessText = computed(() => locale.value.navigationMenu.showLess)
const resolvedLabel = computed(() => label ?? locale.value.navigationMenu.label)

const rootRef = useTemplateRef<HTMLElement>('root')
const tabsRef = useTemplateRef<HTMLElement>('tabs')
const panelRef = useTemplateRef<HTMLElement>('panel')
const subPanelRef = useTemplateRef<HTMLElement>('sub-panel')
const thirdPanelRef = useTemplateRef<HTMLElement>('third-panel')
const windowTarget = shallowRef<Window | null>(null)
const openKey = shallowRef('')
const subKey = shallowRef('')
const thirdKey = shallowRef('')
const overflowOpen = shallowRef(false)
const autoCount = shallowRef<number | null>(null)
const expandedKeys = shallowRef([...defaultExpandedKeys])
/** Parents whose sub-items are fully expanded via the "查看更多" row. */
const expandedChildren = shallowRef<string[]>([])
/** navigation-menu.md: sub-items show five at most, then collapse behind "查看更多". */
const DEFAULT_VISIBLE_CHILDREN = 5
const panelStyle = shallowRef<Record<string, string>>({})
const subPanelStyle = shallowRef<Record<string, string>>({})
const thirdPanelStyle = shallowRef<Record<string, string>>({})
const subAnchor = shallowRef<DOMRect | null>(null)
const thirdAnchor = shallowRef<DOMRect | null>(null)
let layer = 0

const vertical = computed(() => orientation === 'vertical')

const visibleCount = computed(() => {
  if (maxVisible != null)
    return Math.min(items.length, maxVisible)
  if (orientation === 'horizontal' && autoCount.value != null)
    return Math.min(items.length, autoCount.value)
  return items.length
})

const visibleItems = computed(() => items.slice(0, visibleCount.value))

interface VerticalRow {
  item: NavMenuItem
  depth: number
  hasChildren: boolean
  expanded: boolean
  containsActive: boolean
  activeRow: boolean
  /** Synthetic "查看更多 / 收起" row for an expanded parent with more than five children. */
  moreParent?: string
  moreLabel?: string
  moreExpanded?: boolean
}

function containsActive(item: NavMenuItem): boolean {
  if (item.key === model.value)
    return true
  return item.children?.some(containsActive) ?? false
}

const verticalRows = computed<VerticalRow[]>(() => {
  const rows: VerticalRow[] = []
  const walk = (list: NavMenuItem[], depth = 0) => {
    for (const item of list) {
      const hasChildren = !!item.children?.length
      const expanded = hasChildren && expandedKeys.value.includes(item.key)
      rows.push({
        item,
        depth,
        hasChildren,
        expanded,
        containsActive: containsActive(item),
        activeRow: false,
      })
      if (expanded && !collapsed.value) {
        const children = item.children!
        const showAll = expandedChildren.value.includes(item.key)
        const many = children.length > DEFAULT_VISIBLE_CHILDREN
        walk(many && !showAll
          ? children.slice(0, DEFAULT_VISIBLE_CHILDREN)
          : children, depth + 1)
        if (many) {
          rows.push({
            item: { key: `${item.key}::more`, label: '' },
            depth: depth + 1,
            hasChildren: false,
            expanded: false,
            containsActive: false,
            activeRow: false,
            moreParent: item.key,
            moreLabel: showAll
              ? showLessText.value
              : showMoreText.value,
            moreExpanded: showAll,
          })
        }
      }
    }
  }
  walk(items)
  rows.forEach((row) => {
    const children = row.item.children ?? []
    const visibleChildren = row.expanded && !collapsed.value
      ? (children.length > DEFAULT_VISIBLE_CHILDREN && !expandedChildren.value.includes(row.item.key)
          ? children.slice(0, DEFAULT_VISIBLE_CHILDREN)
          : children)
      : []
    row.activeRow = row.containsActive
      && !visibleChildren.some(containsActive)
  })
  return rows
})

const overflowItems = computed(() => (visibleCount.value >= items.length
  ? []
  : items.slice(visibleCount.value)))

const overflowActive = computed(() => overflowItems.value.some(item => item.key === model.value))

let autoObserver: ResizeObserver | undefined
let autoFrame = 0

function scheduleAutoLayout() {
  if (autoFrame || typeof requestAnimationFrame === 'undefined')
    return
  autoFrame = requestAnimationFrame(() => {
    autoFrame = 0
    measureAuto()
  })
}

async function measureAuto() {
  if (orientation !== 'horizontal' || maxVisible != null || !autoOverflow) {
    autoCount.value = null
    return
  }
  const tabs = tabsRef.value
  if (!tabs || typeof getComputedStyle === 'undefined')
    return
  autoCount.value = null
  await nextTick()
  const elements = [
    ...tabs.querySelectorAll<HTMLElement>('.ud-navigation-menu__item'),
  ]
  if (elements.length <= 3)
    return
  const gap = Number.parseFloat(getComputedStyle(tabs).columnGap) || 0
  const width = elements.reduce((sum, element) => sum + element.offsetWidth, 0)
    + gap * Math.max(0, elements.length - 1)
  /* navigation-menu.md: keep at least 40px before the action area; then only three remain. */
  if (width + 40 > tabs.clientWidth)
    autoCount.value = 3
}

onMounted(() => {
  windowTarget.value = window
  autoObserver = new ResizeObserver(scheduleAutoLayout)
  if (rootRef.value)
    autoObserver.observe(rootRef.value)
  if (tabsRef.value)
    autoObserver.observe(tabsRef.value)
  measureAuto()
})

onBeforeUnmount(() => {
  autoObserver?.disconnect()
  if (autoFrame)
    cancelAnimationFrame(autoFrame)
})

watch(() => [
  items,
  orientation,
  maxVisible,
  autoOverflow,
], measureAuto)

function findItem(list: NavMenuItem[], key: string): NavMenuItem | undefined {
  for (const item of list) {
    if (item.key === key)
      return item
    const found = item.children
      ? findItem(item.children, key)
      : undefined
    if (found)
      return found
  }
  return undefined
}

const openItem = computed(() => items.find(item => item.key === openKey.value))
const panelItems = computed(() => (overflowOpen.value
  ? overflowItems.value
  : openItem.value?.children ?? []))
const subItem = computed(() => findItem(items, subKey.value))
const subItems = computed(() => subItem.value?.children ?? [])
const thirdItem = computed(() => findItem(items, thirdKey.value))
const thirdItems = computed(() => thirdItem.value?.children ?? [])
const panelTitle = computed(() => (
  vertical.value && collapsed.value && !overflowOpen.value
    ? openItem.value?.label ?? ''
    : ''
))

function actionsOf(item: NavMenuItem) {
  return item.actions?.slice(0, 2) ?? []
}

function fireAction(item: NavMenuItem, action: NavMenuAction) {
  emit('action', item.key, action.key)
}

function placeThird() {
  const sub = subPanelRef.value
  const third = thirdPanelRef.value
  if (!sub || !third)
    return
  const anchor = thirdAnchor.value ?? sub.getBoundingClientRect()
  const width = third.offsetWidth
  const height = third.offsetHeight
  const subRect = sub.getBoundingClientRect()
  const right = subRect.right + 4
  const left = right + width <= window.innerWidth - 16
    ? right
    : subRect.left - width - 4
  const top = Math.min(
    window.innerHeight - height - 16,
    Math.max(16, anchor.top),
  )
  thirdPanelStyle.value = {
    top: `${top}px`,
    left: `${Math.max(16, left)}px`,
    zIndex: String(layer + 2),
  }
}

function placeSub() {
  const panel = panelRef.value
  const sub = subPanelRef.value
  if (!panel || !sub)
    return
  const anchor = subAnchor.value ?? panel.getBoundingClientRect()
  const width = sub.offsetWidth
  const height = sub.offsetHeight
  const panelRect = panel.getBoundingClientRect()
  const right = anchor.right + 4
  const left = right + width <= window.innerWidth - 16
    ? right
    : panelRect.left - width - 4
  const top = Math.min(
    window.innerHeight - height - 16,
    Math.max(16, anchor.top),
  )
  subPanelStyle.value = {
    top: `${top}px`,
    left: `${Math.max(16, left)}px`,
    zIndex: String(layer + 1),
  }
  nextTick(placeThird)
}

function place() {
  const root = rootRef.value
  const panel = panelRef.value
  if (!root || !panel)
    return
  const trigger = root.querySelector<HTMLElement>('.is-open') ?? root
  const rect = trigger.getBoundingClientRect()
  const side = vertical.value && collapsed.value
  const panelSize = { width: panel.offsetWidth, height: panel.offsetHeight }
  const placed = side
    ? {
        left: Math.min(window.innerWidth - panelSize.width - 16, rect.right + 4),
        top: Math.min(window.innerHeight - panelSize.height - 16, rect.top),
      }
    : placePanel(
        {
          top: rect.top,
          bottom: rect.bottom,
          left: rect.left,
          right: rect.right,
        },
        panelSize,
        {
          width: window.innerWidth,
          height: window.innerHeight,
          /* Specified in dropdown.md: a 16px safe distance from the window edge. */
          margin: 16,
        },
      )
  panelStyle.value = {
    top: `${placed.top}px`,
    left: `${placed.left}px`,
    zIndex: String(layer),
  }
  nextTick(placeSub)
}

function showPanel(key: string, overflow = false) {
  overflowOpen.value = overflow
  openKey.value = overflow ? '' : key
  subKey.value = ''
  thirdKey.value = ''
  subAnchor.value = null
  thirdAnchor.value = null
  const item = items.find(entry => entry.key === key)
  if (!overflow && (!item?.children?.length)) {
    closePanel()
    return
  }
  layer = nextLayerZ()
  nextTick(place)
}

let hoverTimer: ReturnType<typeof setTimeout> | undefined

function cancelHover() {
  clearTimeout(hoverTimer)
  hoverTimer = undefined
}

/** Specified in dropdown.md: hovering for 300ms opens the panel, leaving closes it after 300ms. */
function hoverOpen(key: string, overflow = false) {
  cancelHover()
  hoverTimer = setTimeout(showPanel, 300, key, overflow)
}

function hoverClose() {
  cancelHover()
  hoverTimer = setTimeout(closePanel, 300)
}

function closePanel() {
  cancelHover()
  openKey.value = ''
  subKey.value = ''
  thirdKey.value = ''
  subAnchor.value = null
  thirdAnchor.value = null
  overflowOpen.value = false
}

function openSub(item: NavMenuItem, event?: MouseEvent) {
  if (!vertical.value || !collapsed.value || !item.children?.length) {
    subKey.value = ''
    subAnchor.value = null
    thirdKey.value = ''
    thirdAnchor.value = null
    return
  }
  const target = event?.currentTarget
  if (target instanceof HTMLElement)
    subAnchor.value = target.getBoundingClientRect()
  subKey.value = item.key
  thirdKey.value = ''
  thirdAnchor.value = null
  nextTick(placeSub)
}

function openThird(item: NavMenuItem, event?: MouseEvent) {
  if (!vertical.value || !collapsed.value || !item.children?.length) {
    thirdKey.value = ''
    thirdAnchor.value = null
    return
  }
  const target = event?.currentTarget
  if (target instanceof HTMLElement)
    thirdAnchor.value = target.getBoundingClientRect()
  thirdKey.value = item.key
  nextTick(placeThird)
}

function onPanelOptionEnter(item: NavMenuItem, event: MouseEvent) {
  openSub(item, event)
}

function onPanelOptionClick(item: NavMenuItem, event: MouseEvent) {
  if (item.children?.length) {
    openSub(item, event)
    return
  }
  select(item.key)
}

function onSubOptionEnter(item: NavMenuItem, event: MouseEvent) {
  openThird(item, event)
}

function onSubOptionClick(item: NavMenuItem, event: MouseEvent) {
  if (item.children?.length) {
    openThird(item, event)
    return
  }
  select(item.key)
}

function select(key: string) {
  model.value = key
  closePanel()
}

function toggleItem(item: NavMenuItem) {
  if (vertical.value) {
    if (item.children?.length) {
      const open = expandedKeys.value.includes(item.key)
      expandedKeys.value = open
        ? expandedKeys.value.filter(key => key !== item.key)
        : [...expandedKeys.value, item.key]
      if (open)
        expandedChildren.value = expandedChildren.value.filter(key => key !== item.key)
      return
    }
    select(item.key)
    return
  }
  if (openKey.value === item.key) {
    closePanel()
    return
  }
  if (item.children?.length)
    showPanel(item.key)
  else
    select(item.key)
}

function toggleMore(parentKey: string) {
  expandedChildren.value = expandedChildren.value.includes(parentKey)
    ? expandedChildren.value.filter(key => key !== parentKey)
    : [...expandedChildren.value, parentKey]
}

function onVerticalEnter(item: NavMenuItem) {
  if (!collapsed.value || !item.children?.length)
    return
  hoverOpen(item.key)
}

function onVerticalClick(item: NavMenuItem) {
  if (!collapsed.value || !item.children?.length) {
    toggleItem(item)
    return
  }
  showPanel(item.key)
}

function toggleOverflow() {
  if (overflowOpen.value)
    closePanel()
  else
    showPanel(model.value, true)
}

function onOutside(event: PointerEvent) {
  const target = event.target
  if (
    target instanceof Node
    && (
      rootRef.value?.contains(target)
      || panelRef.value?.contains(target)
      || subPanelRef.value?.contains(target)
      || thirdPanelRef.value?.contains(target)
    )
  ) {
    return
  }
  closePanel()
}

useEventListener(windowTarget, 'pointerdown', onOutside)
useEventListener(windowTarget, 'scroll', place, { capture: true, passive: true })
useEventListener(windowTarget, 'resize', () => {
  place()
  placeSub()
  placeThird()
})

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape')
    closePanel()
}

useEventListener(windowTarget, 'keydown', onKey)
</script>

<template>
  <nav
    ref="root"
    class="ud-navigation-menu"
    :class="[
      `ud-navigation-menu--${orientation}`,
      { 'ud-navigation-menu--collapsed': vertical && collapsed },
    ]"
    :aria-label="resolvedLabel"
  >
    <div class="ud-navigation-menu__brand">
      <slot name="brand" />
    </div>
    <div
      v-if="!vertical"
      ref="tabs"
      class="ud-navigation-menu__tabs"
    >
      <div
        v-for="item in visibleItems"
        :key="item.key"
        class="ud-navigation-menu__item"
        :class="{ 'is-active': model === item.key, 'is-open': openKey === item.key }"
        @mouseenter="item.children?.length && hoverOpen(item.key)"
        @mouseleave="hoverClose()"
      >
        <button
          type="button"
          class="ud-navigation-menu__link"
          :aria-current="model === item.key ? 'page' : undefined"
          :aria-expanded="item.children?.length ? openKey === item.key : undefined"
          @click="toggleItem(item)"
        >
          <span class="ud-navigation-menu__label">{{ item.label }}</span>
          <span
            v-if="item.badge"
            class="ud-navigation-menu__badge"
          >{{ item.badge }}</span>
          <ParkIcon
            v-if="item.children?.length"
            class="ud-navigation-menu__arrow"
            :icon="Down"
          />
        </button>
      </div>
      <div
        v-if="overflowItems.length"
        class="ud-navigation-menu__item"
        :class="{ 'is-active': overflowActive, 'is-open': overflowOpen }"
        @mouseenter="hoverOpen(model, true)"
        @mouseleave="hoverClose()"
      >
        <button
          type="button"
          class="ud-navigation-menu__link"
          :aria-expanded="overflowOpen"
          @click="toggleOverflow"
        >
          <span class="ud-navigation-menu__label">{{ resolvedMoreText }}</span>
          <ParkIcon
            class="ud-navigation-menu__arrow"
            :icon="Down"
          />
        </button>
      </div>
    </div>
    <div
      v-else
      class="ud-navigation-menu__side-list"
    >
      <div
        v-for="row in verticalRows"
        :key="row.item.key"
        class="ud-navigation-menu__side-item"
        :class="{
          'is-active': row.activeRow,
          'is-open': row.expanded || row.moreExpanded === true,
          'is-collapsed': collapsed,
          'has-actions': !collapsed && actionsOf(row.item).length > 0,
        }"
        :style="{ '--ud-nav-depth': row.depth }"
        :title="collapsed ? row.item.label : undefined"
        @mouseenter="onVerticalEnter(row.item)"
        @mouseleave="hoverClose()"
      >
        <button
          v-if="row.moreParent"
          type="button"
          class="ud-navigation-menu__side-link ud-navigation-menu__side-link--more"
          :aria-expanded="row.moreExpanded"
          @click="toggleMore(row.moreParent)"
        >
          <span
            class="ud-navigation-menu__side-icon"
            aria-hidden="true"
          />
          <span class="ud-navigation-menu__side-label">{{ row.moreLabel }}</span>
          <ParkIcon
            class="ud-navigation-menu__side-arrow"
            :icon="Down"
          />
        </button>
        <button
          v-if="!row.moreParent"
          type="button"
          class="ud-navigation-menu__side-link"
          :aria-current="model === row.item.key ? 'page' : undefined"
          :aria-expanded="row.hasChildren ? row.expanded : undefined"
          @click="onVerticalClick(row.item)"
        >
          <span
            v-if="row.item.icon"
            class="ud-navigation-menu__side-icon"
          >
            <ParkIcon :icon="row.item.icon" />
          </span>
          <span
            v-else
            class="ud-navigation-menu__side-icon ud-navigation-menu__side-icon--fallback"
            aria-hidden="true"
          >{{ row.item.label.slice(0, 1) }}</span>
          <span
            v-if="!collapsed"
            class="ud-navigation-menu__side-label"
          >{{ row.item.label }}</span>
          <span
            v-if="!collapsed && row.item.badge"
            class="ud-navigation-menu__side-badge"
          >{{ row.item.badge }}</span>
          <ParkIcon
            v-if="!collapsed && row.hasChildren"
            class="ud-navigation-menu__side-arrow"
            :icon="Down"
          />
        </button>
        <div
          v-if="!collapsed && actionsOf(row.item).length"
          class="ud-navigation-menu__side-actions"
        >
          <button
            v-for="action in actionsOf(row.item)"
            :key="action.key"
            type="button"
            class="ud-navigation-menu__side-action"
            :title="action.label"
            :aria-label="action.label"
            @click.stop="fireAction(row.item, action)"
          >
            <ParkIcon :icon="action.icon ?? More" />
          </button>
        </div>
      </div>
    </div>
    <div class="ud-navigation-menu__actions">
      <slot name="actions" />
    </div>
    <div
      v-if="vertical"
      class="ud-navigation-menu__footer"
    >
      <slot name="footer" />
      <button
        v-if="collapsible"
        type="button"
        class="ud-navigation-menu__collapse"
        :aria-label="collapsed ? locale.navigationMenu.expandSidebar : locale.navigationMenu.collapseSidebar"
        :title="collapsed ? locale.common.expand : locale.common.collapse"
        @click="collapsed = !collapsed"
      >
        <ParkIcon :icon="collapsed ? Right : Left" />
        <span
          v-if="!collapsed"
          class="ud-navigation-menu__collapse-label"
        >{{ locale.navigationMenu.collapseSidebar }}</span>
      </button>
    </div>
    <Teleport to="body">
      <div
        v-if="openKey || overflowOpen"
        ref="panel"
        class="ud-navigation-menu__panel"
        :class="{ 'ud-navigation-menu__panel--side': vertical && collapsed }"
        :style="panelStyle"
        @mouseenter="cancelHover()"
        @mouseleave="hoverClose()"
      >
        <div
          v-if="panelTitle"
          class="ud-navigation-menu__panel-header"
        >
          {{ panelTitle }}
        </div>
        <div
          v-for="item in panelItems"
          :key="item.key"
          class="ud-navigation-menu__panel-row"
          :class="{ 'has-actions': actionsOf(item).length > 0 }"
        >
          <button
            type="button"
            class="ud-navigation-menu__option"
            :class="{ 'is-active': model === item.key }"
            @mouseenter="onPanelOptionEnter(item, $event)"
            @click="onPanelOptionClick(item, $event)"
          >
            <span class="ud-navigation-menu__option-label">{{ item.label }}</span>
            <span
              v-if="item.badge"
              class="ud-navigation-menu__badge"
            >{{ item.badge }}</span>
            <ParkIcon
              v-if="item.children?.length"
              class="ud-navigation-menu__option-arrow"
              :icon="Right"
            />
          </button>
          <div
            v-if="actionsOf(item).length"
            class="ud-navigation-menu__panel-actions"
          >
            <button
              v-for="action in actionsOf(item)"
              :key="action.key"
              type="button"
              class="ud-navigation-menu__panel-action"
              :title="action.label"
              :aria-label="action.label"
              @click.stop="fireAction(item, action)"
            >
              <ParkIcon :icon="action.icon ?? More" />
            </button>
          </div>
        </div>
      </div>
      <div
        v-if="subItems.length"
        ref="sub-panel"
        class="ud-navigation-menu__panel ud-navigation-menu__panel--sub"
        :style="subPanelStyle"
        @mouseenter="cancelHover()"
        @mouseleave="hoverClose()"
      >
        <div
          v-for="item in subItems"
          :key="item.key"
          class="ud-navigation-menu__panel-row"
          :class="{ 'has-actions': actionsOf(item).length > 0 }"
        >
          <button
            type="button"
            class="ud-navigation-menu__option"
            :class="{ 'is-active': model === item.key }"
            @mouseenter="onSubOptionEnter(item, $event)"
            @click="onSubOptionClick(item, $event)"
          >
            <span class="ud-navigation-menu__option-label">{{ item.label }}</span>
            <span
              v-if="item.badge"
              class="ud-navigation-menu__badge"
            >{{ item.badge }}</span>
            <ParkIcon
              v-if="item.children?.length"
              class="ud-navigation-menu__option-arrow"
              :icon="Right"
            />
          </button>
          <div
            v-if="actionsOf(item).length"
            class="ud-navigation-menu__panel-actions"
          >
            <button
              v-for="action in actionsOf(item)"
              :key="action.key"
              type="button"
              class="ud-navigation-menu__panel-action"
              :title="action.label"
              :aria-label="action.label"
              @click.stop="fireAction(item, action)"
            >
              <ParkIcon :icon="action.icon ?? More" />
            </button>
          </div>
        </div>
      </div>
      <div
        v-if="thirdItems.length"
        ref="third-panel"
        class="ud-navigation-menu__panel ud-navigation-menu__panel--sub"
        :style="thirdPanelStyle"
        @mouseenter="cancelHover()"
        @mouseleave="hoverClose()"
      >
        <div
          v-for="item in thirdItems"
          :key="item.key"
          class="ud-navigation-menu__panel-row"
          :class="{ 'has-actions': actionsOf(item).length > 0 }"
        >
          <button
            type="button"
            class="ud-navigation-menu__option"
            :class="{ 'is-active': model === item.key }"
            @click="select(item.key)"
          >
            <span class="ud-navigation-menu__option-label">{{ item.label }}</span>
            <span
              v-if="item.badge"
              class="ud-navigation-menu__badge"
            >{{ item.badge }}</span>
          </button>
          <div
            v-if="actionsOf(item).length"
            class="ud-navigation-menu__panel-actions"
          >
            <button
              v-for="action in actionsOf(item)"
              :key="action.key"
              type="button"
              class="ud-navigation-menu__panel-action"
              :title="action.label"
              :aria-label="action.label"
              @click.stop="fireAction(item, action)"
            >
              <ParkIcon :icon="action.icon ?? More" />
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </nav>
</template>
