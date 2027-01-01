import {
  canSendPack,
  canSendToday,
  pdfUrl,
  sortConcerns,
  updatesNote,
} from '@/pranele/trip/messages/messages'

const trip = {
  doctype: 'Trip',
  name: 'T 1',
  status: 'Planned',
  travel_from: '2027-01-12',
  travel_to: '2027-01-15',
}
const underWay = { ...trip, status: 'Under way' }

describe('messages about a trip', () => {
  it('offers the start pack until the first day', () => {
    expect(canSendPack(trip, '2027-01-12')).toBe(true)
    expect(canSendPack(trip, '2027-01-13')).toBe(false)
    expect(canSendPack({ ...trip, status: 'Cancelled' }, '2027-01-01')).toBe(
      false,
    )
    expect(canSendPack({ status: 'Planned' }, '2027-01-01')).toBe(false)
  })
  it("offers today's plan on the days of a trip under way", () => {
    expect(canSendToday(underWay, '2027-01-15')).toBe(true)
    expect(canSendToday(underWay, '2027-01-16')).toBe(false)
    expect(canSendToday(trip, '2027-01-13')).toBe(false)
  })
  it('puts open concerns first, then the newest', () => {
    const rows = [
      { name: 'old', status: 'Open', reported_on: '2027-01-01' },
      { name: 'done', status: 'Resolved', reported_on: '2027-01-09' },
      { name: 'new', status: 'Open', reported_on: '2027-01-03' },
    ]
    expect(sortConcerns(rows).map((row) => row.name)).toEqual([
      'new',
      'old',
      'done',
    ])
  })
  it('says when updates go out only if it knows', () => {
    expect(updatesNote(null)).toBe('')
    expect(updatesNote({ start_pack_days_before: 1, daily_plan_hour: 7 })).toBe(
      'Trip-start pack 1 day before · day plan at 7:00',
    )
  })
  it('keeps the name of the trip safe in the PDF link', () => {
    expect(pdfUrl(trip)).toContain('name=T+1&format=Pranele+Itinerary')
  })
  it('gives a quote its own print format', () => {
    expect(pdfUrl({ doctype: 'Travel Quote', name: 'Q1' })).toContain(
      'doctype=Travel+Quote&name=Q1&format=Pranele+Quote',
    )
  })
})
