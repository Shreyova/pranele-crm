import { STAGES } from '../board/board'

/** The steps of a trip in order, each `done`, `now` or `later`. */
export function progressSteps(stage) {
  const steps = STAGES.filter(({ key }) => key !== 'lost')
  const now = steps.findIndex(({ key }) => key === stage)
  return steps.map((step, i) => ({
    ...step,
    state: i < now || stage === 'done' ? 'done' : i === now ? 'now' : 'later',
  }))
}

/**
 * What there is to do next: a button's `label` with the `tab` it opens (or
 * `convert`, or `confirm`), or only a `note` when it is someone else's turn.
 */
export function nextStep({ stage, quote, trip, bookings, concerns }) {
  if (stage === 'new') {
    return { label: __('Convert to trip'), convert: true }
  }
  // accepted without its trip request being confirmed, as older versions did
  if (['planning', 'quote'].includes(stage) && quote?.status === 'Accepted') {
    return {
      label: __('Confirm trip'),
      confirm: true,
      note: __('The client accepted the quote'),
    }
  }
  if (stage === 'planning' || (stage === 'quote' && !wentOut(quote))) {
    if (!quote) return { label: __('Create quote'), tab: 'plan' }
    const priced =
      quote.budget_sell || quote.standard_sell || quote.premium_sell
    return priced
      ? { label: __('Send quote'), tab: 'plan' }
      : { label: __('Price the trip'), tab: 'plan' }
  }
  if (stage === 'quote') {
    return {
      label: __('Open quote'),
      tab: 'plan',
      note: __('Waiting for the client’s answer'),
    }
  }
  if (!trip || !['confirmed', 'travelling'].includes(stage)) return null
  if (concerns?.some(({ status }) => status === 'Open')) {
    return { label: __('Answer the concern'), tab: 'messages' }
  }
  if (stage === 'travelling') return { note: __('The client is travelling') }
  if (!bookings) return null // still loading
  if (!bookings.length) {
    return { label: __('Request bookings'), tab: 'bookings' }
  }
  const open = bookings.filter(({ status }) => status !== 'Confirmed').length
  if (open) {
    return {
      label: __('Check bookings'),
      tab: 'bookings',
      note:
        open === 1
          ? __('1 booking not confirmed')
          : __('{0} bookings not confirmed', [open]),
    }
  }
  if (!trip.sent_on) return { label: __('Send itinerary'), tab: 'messages' }
  return { note: __('Ready to travel') }
}

const wentOut = (quote) =>
  Boolean(quote && (quote.status !== 'Draft' || quote.sent_on))
