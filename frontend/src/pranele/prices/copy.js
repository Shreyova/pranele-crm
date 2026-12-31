import { notify } from '../trip/notify'

export async function copyLink(link) {
  try {
    await navigator.clipboard.writeText(link)
    notify.success(__('Copied'))
  } catch {
    notify.error(__('Could not copy.'))
  }
}
