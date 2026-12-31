import { call } from 'frappe-ui'
import { list } from '../../api'
import { sortConcerns } from './messages'

export const loadConcerns = async (trip) =>
  sortConcerns(
    await list(
      'Trip Issue',
      [
        'name',
        'issue',
        'details',
        'status',
        'reported_on',
        'resolution',
        'resolved_on',
      ],
      { trip },
    ),
  )

export const loadMessages = (trip) =>
  list(
    'Traveller Message',
    [
      'name',
      'kind',
      'for_date',
      'channel',
      'recipient',
      'status',
      'subject',
      'message',
      'creation',
    ],
    { trip },
    { order_by: 'creation desc' },
  )

export const loadVersions = (trip) =>
  list(
    'Itinerary Version',
    ['name', 'version', 'status', 'approved_on', 'changes'],
    { trip },
    { order_by: 'version desc' },
  )

/** The agency-wide settings, or null for people who may not read them. */
export const loadUpdateSettings = () =>
  call('frappe.client.get', {
    doctype: 'Travel CRM Settings',
    name: 'Travel CRM Settings',
  }).catch(() => null)

const about = (trip) => ({ doctype: 'Trip', name: trip.name })
export const emailItinerary = (trip) =>
  call('pranele_travel.sending.send_to_client', about(trip))
export const whatsappItinerary = (trip) =>
  call('pranele_travel.sending.whatsapp_link', about(trip))
/** Whether the last email went out; the trip learns it when someone looks. */
export const refreshSent = (trip) =>
  call('pranele_travel.sending.refresh_sent_status', about(trip))
export const sendNow = (trip, kind) =>
  call('pranele_travel.trip_updates.send_now', { trip: trip.name, kind })

export const addConcern = (trip, { issue, details }) =>
  call('frappe.client.insert', {
    doc: {
      doctype: 'Trip Issue',
      trip: trip.name,
      issue,
      details,
      status: 'Open',
    },
  })
export const resolveConcern = (name, resolution) =>
  call('frappe.client.set_value', {
    doctype: 'Trip Issue',
    name,
    fieldname: { status: 'Resolved', resolution },
  })
