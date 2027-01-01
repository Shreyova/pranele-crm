import { hasFlowLauncher } from '@/utils/flowLauncher'
import { useStorage } from '@vueuse/core'

/** Whether the panel is open, remembered per person. */
export const agentOpen = useStorage('praneleAgentOpen', false)
export function toggleAgent() {
  agentOpen.value = !agentOpen.value
}

// Ctrl or Cmd+I. Flow opens its own panel on the same keys, from a listener
// that is added after this one. Italics in a text editor stay italics.
window.addEventListener(
  'keydown',
  (event) => {
    if (event.key?.toLowerCase() !== 'i') return
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey)
      return
    if (event.target.isContentEditable || !hasFlowLauncher()) return
    event.preventDefault()
    event.stopImmediatePropagation()
    toggleAgent()
  },
  true,
)
