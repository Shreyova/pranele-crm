import { formatDate } from '@/utils'
import { timestampCell } from '@/composables/useTimelinePreferences'
import { getMeta } from '@/stores/meta'
import { statusWord } from './words'

// Status colours for the travel doctypes' Select fields named `status`.
const STATUS_COLORS = {
  Draft: 'gray',
  Open: 'orange',
  Pending: 'orange',
  Requested: 'orange',
  Sent: 'blue',
  Quoted: 'blue',
  'Waiting for offers': 'orange',
  Planned: 'blue',
  'Under way': 'orange',
  Confirmed: 'green',
  Accepted: 'green',
  Approved: 'green',
  Booked: 'green',
  Completed: 'green',
  Resolved: 'green',
  Closed: 'gray',
  Rejected: 'red',
  Cancelled: 'red',
  Declined: 'red',
  Lost: 'red',
}

/** The badge colour of a travel record's status. */
export function statusColor(status) {
  return STATUS_COLORS[status] || 'gray'
}

/** One list cell of a travel doctype's row, shaped as CRM's list views expect. */
export function getTravelCell(doctype, key, doc, columns = []) {
  if (['modified', 'creation'].includes(key)) return timestampCell(doc[key])
  if (key === 'status') {
    return {
      name: doc.status, // what a click on it filters by
      label: statusWord(doctype, doc.status),
      color: statusColor(doc.status),
    }
  }
  const type = columns.find((col) => (col.key || col.value) === key)?.type
  if (['Date', 'Datetime'].includes(type)) {
    return doc[key] ? formatDate(doc[key], '', true, type === 'Datetime') : ''
  }
  const { getFormattedCurrency, getFormattedFloat, getFormattedPercent } =
    getMeta(doctype)
  if (type === 'Currency') return getFormattedCurrency(key, doc)
  if (type === 'Float') return getFormattedFloat(key, doc)
  if (type === 'Percent') return getFormattedPercent(key, doc)
  return doc[key]
}
