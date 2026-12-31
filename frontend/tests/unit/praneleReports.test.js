import { describe, expect, it } from 'vitest'
import {
  STANDARD_LAYOUT,
  donutSlices,
  dressAxisChart,
  durationText,
  isEmptyChart,
  mix,
  numberTexts,
  placeWidgets,
  shareText,
  stageColors,
  withLabel,
} from '@/pranele/reports/reports'

const widget = (name, x, y, w, h, type = 'number_chart') => ({
  name,
  type,
  layout: { i: name, x, y, w, h },
})
const places = (widgets) =>
  widgets.map(({ name, place }) => [name, place.x, place.y, place.w, place.h])

describe('placeWidgets', () => {
  it('stacks the rows CRM stores overlapping', () => {
    const items = [
      widget('chart', 0, 4, 10, 9, 'axis_chart'),
      widget('b', 0, 2, 4, 3),
      widget('a', 0, 0, 4, 3),
      widget('spacer', 8, 2, 12, 3, 'spacer'),
      widget('c', 8, 0, 4, 3),
    ]
    expect(places(placeWidgets(items))).toEqual([
      ['a', 0, 0, 4, 3],
      ['c', 8, 0, 4, 3],
      ['b', 0, 3, 4, 3],
      ['spacer', 8, 3, 12, 3],
      ['chart', 0, 6, 10, 9],
    ])
    expect(items[1].layout.y).toBe(2)
  })
  it('leaves the standard layout as it is and rotates the four tints', () => {
    const placed = placeWidgets(STANDARD_LAYOUT)
    expect(placed.map((item) => item.place)).toEqual(
      STANDARD_LAYOUT.map((item) => item.layout),
    )
    expect(placed.map((item) => item.tint).filter(Boolean)).toEqual(
      'lavender peach sky mint lavender peach sky'.split(' '),
    )
  })
  it('gives the salesperson chart’s room away for one who works alone', () => {
    const placed = placeWidgets(STANDARD_LAYOUT, { solo: true })
    expect(placed.some((item) => item.name === 'deals_by_salesperson')).toBe(
      false,
    )
    const beside = placed.find((item) => item.name === 'deals_by_territory')
    expect(beside.place).toMatchObject({ x: 0, w: 20 })
  })
})

describe('numberTexts', () => {
  const texts = (name, data) => {
    const { value, delta, tone } = numberTexts({ name, data })
    return [value, delta, tone]
  }
  it.each([
    [
      'total_leads',
      { value: 1200, delta: 12, deltaSuffix: '%' },
      ['1,200', '+12%', 'good'],
    ],
    [
      'won_deals',
      { value: 0, delta: -5, deltaSuffix: '%' },
      ['0', '-5%', 'bad'],
    ],
    [
      'won_deals',
      { value: 3, delta: 0.01, deltaSuffix: '%' },
      ['3', '0%', 'none'],
    ],
    [
      'average_deal_value',
      { value: 241414.28, delta: -1000, prefix: '₹' },
      ['₹2.4L', '-₹1,000', 'bad'],
    ],
    [
      'average_time_to_close_a_deal',
      {
        value: 4.25,
        delta: -1.5,
        suffix: ' days',
        deltaSuffix: ' days',
        negativeIsBetter: true,
      },
      ['4d 6h', '-1d 12h', 'good'],
    ],
    [
      'someone_elses',
      { value: 7.25, prefix: '~', suffix: ' km' },
      ['~7.3 km', '~0', 'none'],
    ],
  ])('%s', (name, data, expected) => {
    expect(texts(name, data)).toEqual(expected)
  })
  it('rounds hours into days', () => {
    expect(durationText(1.999)).toBe('2d 0h')
    expect(durationText(null)).toBe('0d 0h')
  })
})

describe('charts', () => {
  const colors = [
    '#111111',
    '#222222',
    '#333333',
    '#444444',
    '#555555',
    '#666666',
    '#777777',
    '#888888',
  ]
  it('adds up the slices that do not fit', () => {
    const data = [1, 9, 8, 7, 6, 5, 4, 0, 3].map((count, i) => ({
      source: `s${i}`,
      count,
    }))
    const slices = donutSlices(
      { data, categoryColumn: 'source', valueColumn: 'count' },
      'Others',
    )
    expect(slices).toHaveLength(7)
    expect(slices.map((slice) => slice.value)).toEqual([9, 8, 7, 6, 5, 4, 4])
    expect(slices.at(-1)).toMatchObject({ label: 'Others', color: 'gray' })
    expect(slices.reduce((sum, slice) => sum + slice.share, 0)).toBeCloseTo(1)
  })
  it('prints a small share as more than nothing', () => {
    expect([0.004, 0.125, 1].map(shareText)).toEqual(['<1%', '13%', '100%'])
  })
  it('takes the board’s colours and steps for stages of one type', () => {
    const types = { New: 'Open', Quoted: 'Ongoing', Talks: 'Ongoing' }
    const found = stageColors(
      ['Enquiries', 'New', 'Quoted', 'Talks'],
      (name) => types[name],
      { colors, surface: '#ffffff' },
    )
    expect(found).toEqual({
      Enquiries: '#111111',
      New: '#444444',
      Quoted: '#555555',
      Talks: mix('#555555', '#ffffff', 0.65),
    })
  })
  it('mixes with a shortened white', () => {
    expect(mix('#000000', '#fff', 0.5)).toBe('#808080')
  })
  it('names the bar of trip requests without an owner', () => {
    const rows = [
      { salesperson: 'Asha', deals: 2 },
      { salesperson: null, deals: 1 },
    ]
    expect(withLabel(rows, 'salesperson', 'No owner')).toEqual([
      rows[0],
      { salesperson: 'No owner', deals: 1 },
    ])
  })
  it('is empty with only zeros', () => {
    const series = [{ name: 'a' }]
    expect(isEmptyChart({ data: [{ a: 0 }], series })).toBe(true)
    expect(isEmptyChart({ data: [{ a: 0 }, { a: 2 }], series })).toBe(false)
  })
  it('writes amounts as money on their own axis only', () => {
    const chart = dressAxisChart(
      {
        data: [{ territory: 'Goa', deals: 2, value: 150000 }],
        y: ['deals'],
        y2: ['value'],
        seriesConfig: { deals: { label: 'Trips' }, value: { type: 'line' } },
        xAxis: { title: 'Territory' },
      },
      { colors, currency: 'INR' },
    )
    expect(chart.y2Axis.format(150000)).toBe('₹1.5L')
    expect(chart.yAxis.format).toBeUndefined()
    expect(chart.yAxis.echartOptions.minInterval).toBe(1)
    expect(chart.seriesConfig.value.format(150000)).toBe('₹1,50,000')
    expect(chart.seriesConfig.deals).toMatchObject({
      label: 'Trips',
      color: '#111111',
    })
    expect(chart.xAxis).toMatchObject({ title: 'Territory' })
  })
})
