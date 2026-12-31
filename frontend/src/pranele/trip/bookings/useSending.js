import { ref } from 'vue'
import { serverMessage } from '../../enquiry/enquiry'
import { notify } from '../notify'
import { sendBooking } from './useBookings'

/** Says how a request went out. */
export function tell(sent) {
  if (sent.emailed) {
    notify.success(__('Booking request emailed to {0}', [sent.supplier_name]))
  } else if (sent.whatsapp_link) {
    // blocked by some browsers this long after the click; the panel has a button
    window.open(sent.whatsapp_link, '_blank', 'noopener')
    notify.success(__('Opened WhatsApp for {0}', [sent.supplier_name]))
  } else {
    notify.warning(
      __('{0} has no email or WhatsApp. Copy the reply link and share it.', [
        sent.supplier_name,
      ]),
    )
  }
}

/** Sends a request again. `reload` runs when it failed: it may be answered. */
export function useSending(reload) {
  const sending = ref(false)
  async function send(name) {
    sending.value = true
    try {
      tell(await sendBooking(name))
    } catch (error) {
      notify.error(serverMessage(error, __('The request could not be sent.')))
      reload()
    } finally {
      sending.value = false
    }
  }
  return { sending, send }
}
