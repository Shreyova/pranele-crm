import { call } from 'frappe-ui'
import { reactive } from 'vue'
import {
  concernsByTrip,
  followUpRows,
  namesToLoad,
  openEnquiries,
  quoteTotals,
  systemNow,
  todayDates,
  todayFilters,
  tripDay,
  wonTotals,
} from './today'

// Everything is read with Frappe's own list calls, which return only the
// records the signed-in person may see.
const list = (doctype, fields, filters, options = {}) =>
  call('frappe.client.get_list', {
    doctype,
    fields,
    filters,
    limit_page_length: 0,
    ...options,
  })
const count = (doctype, filters) =>
  call('frappe.client.get_count', { doctype, filters })

const FOLLOW_UPS_SHOWN = 50

// The fields that hold a record's title and phone number.
const NAME_FIELDS = {
  'CRM Lead': ['lead_name', 'mobile_no'],
  'CRM Deal': ['lead_name', 'mobile_no'],
  Trip: ['client_name'],
  'Travel Supplier': ['supplier_name', 'phone'],
}

/**
 * One card's data. Each card loads, fails and retries on its own, so a failed
 * one leaves the others standing. An answer that a newer load has overtaken is
 * dropped.
 */
export function useCard(load) {
  let latest = 0
  const card = reactive({
    data: null,
    loading: false,
    error: false,
    async reload() {
      const mine = ++latest
      card.loading = true
      card.error = false
      try {
        const data = await load()
        if (mine === latest) card.data = data
      } catch (error) {
        console.error('Today card failed to load', error)
        if (mine === latest) card.error = true
      } finally {
        if (mine === latest) card.loading = false
      }
    },
  })
  card.reload()
  return card
}

const dates = () => todayDates(systemNow())

async function openStatuses() {
  const statuses = await list('CRM Lead Status', ['name'], {
    type: ['in', ['Open', 'Ongoing']],
  })
  return statuses.map((status) => status.name)
}

export async function loadEnquiries() {
  const open = openEnquiries(await openStatuses())
  const [total, recent, unanswered] = await Promise.all([
    count('CRM Lead', open),
    count('CRM Lead', {
      ...open,
      creation: ['>=', dates().startOfYesterday],
    }),
    count('CRM Lead', { ...open, communication_status: 'Open' }),
  ])
  return { total, recent, unanswered }
}

export async function loadQuotes() {
  const fields = ['standard_sell', 'budget_sell', 'valid_till']
  return quoteTotals(
    await list('Travel Quote', fields, { status: 'Sent' }),
    dates(),
  )
}

export async function loadDepartures() {
  const trips = await list('Trip', ['name'], todayFilters.departing(dates()))
  const late = trips.length
    ? await count('Booking Request', {
        ...todayFilters.lateBookings(),
        trip: ['in', trips.map((trip) => trip.name)],
      })
    : 0
  return { total: trips.length, late }
}

export async function loadWon() {
  const fields = ['deal_value', 'exchange_rate']
  return wonTotals(await list('CRM Deal', fields, todayFilters.won(dates())))
}

/** `user` limits the list to one person's follow-ups. */
export async function loadFollowUps(user) {
  const page = { limit_page_length: FOLLOW_UPS_SHOWN }
  const statuses = await openStatuses()
  const [tasks, bookings, leads] = await Promise.all([
    list(
      'CRM Task',
      [
        'name',
        'title',
        'status',
        'priority',
        'due_date',
        'all_day',
        'assigned_to',
        'reference_doctype',
        'reference_docname',
      ],
      todayFilters.dueTasks(dates(), user),
      { ...page, order_by: 'due_date asc' },
    ),
    list(
      'Booking Request',
      [
        'name',
        'trip',
        'supplier',
        'supplier_name',
        'service_type',
        'date_from',
        'date_to',
        'status',
        'reply_by',
        'owner',
      ],
      todayFilters.lateBookings(user),
      { ...page, order_by: 'reply_by asc' },
    ),
    list(
      'CRM Lead',
      [
        'name',
        'lead_name',
        'status',
        'destination',
        'travel_from',
        'travel_to',
        'mobile_no',
        'response_by',
        'lead_owner',
      ],
      todayFilters.unanswered(statuses, user),
      { ...page, order_by: 'response_by asc' },
    ),
  ])
  const found = { tasks, bookings, leads }
  return {
    rows: followUpRows(found, await loadNames(namesToLoad(found))),
    // a full page means there can be more than are shown
    more: Object.values(found).some((rows) => rows.length >= FOLLOW_UPS_SHOWN),
  }
}

async function loadNames(wanted) {
  const loaded = await Promise.all(
    Object.entries(wanted).map(async ([doctype, names]) => {
      const [title, phone] = NAME_FIELDS[doctype]
      const rows = await list(doctype, ['name', title, phone].filter(Boolean), {
        name: ['in', names],
      })
      return [
        doctype,
        Object.fromEntries(
          rows.map((row) => [
            row.name,
            { title: row[title], phone: row[phone] },
          ]),
        ),
      ]
    }),
  )
  return Object.fromEntries(loaded)
}

export async function loadTravelling() {
  const { today } = dates()
  const trips = await list(
    'Trip',
    ['name', 'client_name', 'destination', 'travel_from', 'travel_to'],
    { status: 'Under way' },
    { order_by: 'travel_from asc' },
  )
  const issues = trips.length
    ? await list('Trip Issue', ['trip'], {
        status: 'Open',
        trip: ['in', trips.map((trip) => trip.name)],
      })
    : []
  const concerns = concernsByTrip(issues)
  return trips.map((trip) => ({
    ...trip,
    day: tripDay(trip, today),
    concerns: concerns[trip.name] || 0,
  }))
}

/** The hour tomorrow's day plans go out, or null when they don't. */
export async function loadPlanHour() {
  try {
    const settings = await call('frappe.client.get', {
      doctype: 'Travel CRM Settings',
      name: 'Travel CRM Settings',
    })
    return settings.send_trip_updates ? settings.daily_plan_hour : null
  } catch {
    return null // a line of extra information, not worth an error
  }
}
