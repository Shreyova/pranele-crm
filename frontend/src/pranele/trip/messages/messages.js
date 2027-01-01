export const ITINERARY_HUES = {
  'Waiting for client': 'amber',
  Approved: 'green',
  Replaced: 'gray',
}
export const SENT_THEMES = { Queued: 'gray', Sent: 'green', Failed: 'red' }

/** Open concerns first, then the newest. */
export const sortConcerns = (concerns) =>
  [...concerns].sort(
    (a, b) =>
      Number(a.status !== 'Open') - Number(b.status !== 'Open') ||
      (b.reported_on || '').localeCompare(a.reported_on || ''),
  )

const active = (trip) => ['Planned', 'Under way'].includes(trip.status)

/** The trip-start pack says the trip starts soon, so not once it has started. */
export const canSendPack = (trip, today) =>
  Boolean(active(trip) && trip.travel_from && today <= trip.travel_from)

/** Today's plan, on a day of a trip that is under way. */
export const canSendToday = (trip, today) =>
  Boolean(
    trip.status === 'Under way' &&
      trip.travel_from &&
      trip.travel_from <= today &&
      today <= (trip.travel_to || trip.travel_from),
  )

/**
 * When updates go out. `settings` is null for people who may not read the
 * settings; then nothing is said rather than something that could be wrong.
 */
export function updatesNote(settings) {
  if (!settings) return ''
  const days = settings.start_pack_days_before
  const pack =
    days === 1
      ? __('Trip-start pack 1 day before')
      : __('Trip-start pack {0} days before', [days])
  return `${pack} · ${__('day plan at {0}:00', [settings.daily_plan_hour])}`
}

const PRINT_FORMATS = {
  Trip: 'Pranele Itinerary',
  'Travel Quote': 'Pranele Quote',
}
/** A trip's itinerary or a quote, as the PDF the client gets. */
export const pdfUrl = (doc) =>
  `/api/method/frappe.utils.print_format.download_pdf?${new URLSearchParams({
    doctype: doc.doctype,
    name: doc.name,
    format: PRINT_FORMATS[doc.doctype],
    no_letterhead: 1,
  })}`
