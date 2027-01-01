import { leadName } from '../names'
import { dayjs, getConfig } from 'frappe-ui'

// What the Today page counts and lists. Only filters, sums and sorting live
// here, so they can be tested; useToday.js asks the server.

const DAY = 'YYYY-MM-DD'
const MINUTE = 'YYYY-MM-DD HH:mm:ss'
const OPEN_TASK = ['not in', ['Done', 'Canceled']]

/** Now, on the server's clock: records keep their dates in the system time zone. */
export function systemNow() {
  const zone = getConfig('systemTimezone')
  return zone ? dayjs().tz(zone) : dayjs()
}

/** The dates every filter needs, worked out once per load. */
export function todayDates(now) {
  return {
    today: now.format(DAY),
    endOfToday: `${now.format(DAY)} 23:59:59`,
    startOfYesterday: `${now.subtract(1, 'day').format(DAY)} 00:00:00`,
    inAWeek: now.add(7, 'day').format(DAY),
    monthStart: now.startOf('month').format(DAY),
    monthEnd: now.endOf('month').format(DAY),
  }
}

/** A converted enquiry goes on as a trip request, so it is no longer open. */
export function openEnquiries(statuses) {
  return { converted: 0, status: ['in', statuses] }
}

export const todayFilters = {
  dueTasks: (dates, user) => ({
    status: OPEN_TASK,
    due_date: ['<=', dates.endOfToday],
    ...(user && { assigned_to: user }),
  }),
  // `late` stays ticked after the supplier answers, so ask for open ones only
  lateBookings: (user) => ({
    late: 1,
    status: 'Requested',
    ...(user && { owner: user }),
  }),
  // whatever the SLA says: without an SLA policy its status is empty
  unanswered: (statuses, user) => ({
    ...openEnquiries(statuses),
    communication_status: 'Open',
    ...(user && { lead_owner: user }),
  }),
  departing: (dates) => ({
    status: 'Planned',
    travel_from: ['between', [dates.today, dates.inAWeek]],
  }),
  won: (dates) => ({
    status: 'Won',
    closed_date: ['between', [dates.monthStart, dates.monthEnd]],
  }),
}

/** The value of the quotes that are out, and how many run out within a week. */
export function quoteTotals(quotes, dates) {
  return {
    count: quotes.length,
    value: sum(quotes, (quote) => quote.standard_sell || quote.budget_sell),
    expiring: quotes.filter(
      ({ valid_till }) =>
        valid_till && valid_till >= dates.today && valid_till <= dates.inAWeek,
    ).length,
  }
}

/** Trip requests can be in another currency; the total is in the site's own. */
export function wonTotals(deals) {
  return {
    count: deals.length,
    value: sum(deals, (deal) => deal.deal_value * (deal.exchange_rate || 1)),
  }
}

function sum(rows, value) {
  return rows.reduce((total, row) => total + (Number(value(row)) || 0), 0)
}

/** "Day 2 of 6" for a trip under way, or nothing when its dates don't say. */
export function tripDay(trip, today) {
  if (!trip.travel_from || !trip.travel_to) return null
  const day = dayjs(today).diff(dayjs(trip.travel_from), 'day') + 1
  const days = dayjs(trip.travel_to).diff(dayjs(trip.travel_from), 'day') + 1
  return day >= 1 && day <= days ? { day, days } : null
}

/**
 * An amount in few characters: ₹14.2L for rupees, $1.4M elsewhere. Rupees under
 * a lakh are written out, because the short form of a thousand there is "T".
 */
export function shortMoney(value, currency = 'INR') {
  const rupees = currency === 'INR'
  const full = rupees && Math.abs(value) < 100000
  return new Intl.NumberFormat(rupees ? 'en-IN' : 'en', {
    style: 'currency',
    currency,
    notation: full ? 'standard' : 'compact',
    minimumFractionDigits: 0,
    maximumFractionDigits: full ? 0 : 1,
  }).format(value || 0)
}

/**
 * The follow-ups of the three records in one list, the longest waiting first.
 * `names` maps a record to { title, phone }: the enquiry or trip request of a
 * task, the trip and the supplier of a booking.
 */
export function followUpRows({ tasks, bookings, leads }, names = {}) {
  const named = (doctype, name) => names[doctype]?.[name] || {}
  return [
    ...tasks.map((task) => {
      const about = named(task.reference_doctype, task.reference_docname)
      return {
        key: `task-${task.name}`,
        kind: 'task',
        doctype: 'CRM Task',
        name: task.name,
        title: task.title,
        about: about.title || '',
        phone: about.phone || '',
        due: task.due_date,
        // an all-day task is due when its day ends
        dueBy: task.all_day
          ? `${task.due_date.slice(0, 10)} 23:59:59`
          : task.due_date,
        owner: task.assigned_to,
        doc: task,
      }
    }),
    ...bookings.map((booking) => ({
      key: `booking-${booking.name}`,
      kind: 'booking',
      doctype: 'Booking Request',
      name: booking.name,
      title: booking.supplier_name || booking.name,
      about: named('Trip', booking.trip).title || '',
      phone: named('Travel Supplier', booking.supplier).phone || '',
      due: booking.reply_by,
      dueBy: booking.reply_by,
      owner: booking.owner,
      doc: booking,
    })),
    ...leads.map((lead) => ({
      key: `enquiry-${lead.name}`,
      kind: 'enquiry',
      doctype: 'CRM Lead',
      name: lead.name,
      title: leadName(lead),
      about: lead.destination || '',
      phone: lead.mobile_no || '',
      due: lead.response_by,
      dueBy: lead.response_by,
      since: lead.creation,
      owner: lead.lead_owner,
      doc: lead,
    })),
  ].sort((a, b) => sortTime(a).localeCompare(sortTime(b)))
}

// an enquiry with no time to reply by has waited since it came in
const sortTime = (row) => row.dueBy || row.since || '9'

/** Whether a follow-up's time has passed, on the server's clock. */
export function isLate(row, now) {
  return Boolean(row.dueBy) && row.dueBy < now.format(MINUTE)
}

/** The records whose names the follow-ups show, as { doctype: [names] }. */
export function namesToLoad({ tasks, bookings }) {
  const wanted = {}
  const add = (doctype, name) => {
    if (doctype && name) (wanted[doctype] ??= new Set()).add(name)
  }
  for (const task of tasks) {
    if (['CRM Lead', 'CRM Deal'].includes(task.reference_doctype)) {
      add(task.reference_doctype, task.reference_docname)
    }
  }
  for (const booking of bookings) {
    add('Trip', booking.trip)
    add('Travel Supplier', booking.supplier)
  }
  return Object.fromEntries(
    Object.entries(wanted).map(([doctype, names]) => [doctype, [...names]]),
  )
}

/** How many open concerns each trip has. */
export function concernsByTrip(issues) {
  const counts = {}
  for (const { trip } of issues) counts[trip] = (counts[trip] || 0) + 1
  return counts
}

/** An amount in full: ₹1,50,000 or $1,499.50, with cents only when it has some. */
export function fullMoney(value, currency = 'INR') {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en', {
    style: 'currency',
    currency,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value)
}
