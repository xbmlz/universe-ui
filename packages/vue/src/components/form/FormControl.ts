import type { PropType, VNode, VNodeProps } from 'vue'
import { cloneVNode, defineComponent, isVNode } from 'vue'

export default defineComponent({
  name: 'FormControl',
  props: {
    nodes: {
      type: Array as PropType<VNode[]>,
      required: true,
    },
    extra: {
      type: Object as PropType<Record<string, unknown>>,
      default: () => ({}),
    },
  },
  setup(props) {
    return () => props.nodes.map((node) => {
      if (!isVNode(node))
        return node
      const extra = { ...props.extra }
      // A control that sets its own size or disabled wins over the form defaults.
      if (node.props?.size !== undefined)
        delete extra.size
      if (node.props?.disabled !== undefined)
        delete extra.disabled
      return Object.keys(extra).length
        ? cloneVNode(node, extra as VNodeProps)
        : node
    })
  },
})
