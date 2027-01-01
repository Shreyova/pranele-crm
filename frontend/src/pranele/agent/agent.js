// What the Ask Pranele panel offers to do, and the record it is asked about.
import { KINDS } from '../trip/trip'

const RECORDS = {
  Contact: ['Contact', 'contactId'],
  Organization: ['CRM Organization', 'organizationId'],
  Lead: ['CRM Lead', 'leadId'],
  Deal: ['CRM Deal', 'dealId'],
  Trip: ['Trip', 'name'],
  Quote: ['Travel Quote', 'name'],
  'Price Request': ['Price Request', 'name'],
  'Booking Request': ['Booking Request', 'name'],
  Supplier: ['Travel Supplier', 'name'],
  Package: ['Tour Package', 'name'],
}

/** The record on the page, as the assistant is told about it, or null. */
export function pageRecord(route) {
  if (route?.name === 'Trip Page') {
    const { kind, name } = route.params
    return { doctype: KINDS[kind], name }
  }
  const [doctype, param] = RECORDS[route?.name] || []
  const name = doctype && route.params?.[param]
  return name ? { doctype, name } : null
}

const task = (icon, hue, label, ask) => ({ icon, hue, label, ask })

/** The tasks to offer: about the record on the page first, or for the day. */
export function agentTasks(record) {
  if (record?.doctype === 'CRM Lead') {
    return [
      task(
        'lucide-message-circle',
        'blue',
        __('Write a reply'),
        __('Write a reply to this enquiry that asks for what is missing.'),
      ),
      task(
        'lucide-list-checks',
        'violet',
        __('What is missing?'),
        __('What do we still need to know before we can plan this trip?'),
      ),
      task(
        'lucide-package',
        'teal',
        __('Find a package'),
        __('Which of our packages fit this enquiry?'),
      ),
    ]
  }
  if (['CRM Deal', 'Travel Quote'].includes(record?.doctype)) {
    return [
      task(
        'lucide-file-text',
        'amber',
        __('Build a quote'),
        __('Build a quote for this trip from our rate contracts and packages.'),
      ),
      task(
        'lucide-tag',
        'teal',
        __('Ask suppliers for prices'),
        __('Ask suppliers for the prices this trip still needs.'),
      ),
      task(
        'lucide-scale',
        'violet',
        __('Compare the offers'),
        __('Compare the supplier offers for this trip and suggest one.'),
      ),
      task(
        'lucide-info',
        'blue',
        __('Sum up this trip'),
        __('Sum up where this trip stands and what to do next.'),
      ),
    ]
  }
  if (record?.doctype === 'Trip') {
    return [
      task(
        'lucide-map',
        'blue',
        __('Plan the days'),
        __('Suggest a day-by-day plan for this trip.'),
      ),
      task(
        'lucide-calendar-check',
        'green',
        __('Check the bookings'),
        __('Which bookings of this trip are not confirmed yet?'),
      ),
      task(
        'lucide-message-circle',
        'amber',
        __('Write to the client'),
        __('Write a short message to the client about their trip.'),
      ),
    ]
  }
  return [
    task(
      'lucide-sun',
      'amber',
      __('Plan my day'),
      __('What should I work on first today?'),
    ),
    task(
      'lucide-clock',
      'red',
      __('Find what is waiting'),
      __('Which enquiries and suppliers are waiting for an answer?'),
    ),
    task(
      'lucide-chart-column',
      'violet',
      __('Look at this month'),
      __('How many trips were confirmed this month, and for how much?'),
    ),
  ]
}
