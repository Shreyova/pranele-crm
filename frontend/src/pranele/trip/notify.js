import { toast } from 'frappe-ui'

// On the left, because the buttons that save and send are at the bottom right.
const at = { position: 'bottom-left' }

export const notify = {
  success: (message) => toast.success(message, at),
  warning: (message) => toast.warning(message, at),
  error: (message) => toast.error(message, at),
}
