import { fullMoney, shortMoney } from '../today/today'

// The Reports page shows CRM's dashboard: the server says which widgets there
// are, where they sit and what they hold. This file places and words them.

const COLUMNS = 20

// Where CRM's standard dashboard has its widgets, to draw while the first
// answer is on its way: name, type, x, y, width, height.
export const STANDARD_LAYOUT = [
  ['total_leads', 'number_chart', 0, 0, 4, 3],
  ['average_time_to_close_a_lead', 'number_chart', 4, 0, 4, 3],
  ['ongoing_deals', 'number_chart', 8, 0, 4, 3],
  ['won_deals', 'number_chart', 12, 0, 4, 3],
  ['average_won_deal_value', 'number_chart', 16, 0, 4, 3],
  ['average_deal_value', 'number_chart', 0, 3, 4, 3],
  ['average_time_to_close_a_deal', 'number_chart', 4, 3, 4, 3],
  ['spacer', 'spacer', 8, 3, 12, 3],
  ['sales_trend', 'axis_chart', 0, 6, 10, 9],
  ['forecasted_revenue', 'axis_chart', 10, 6, 10, 9],
  ['funnel_conversion', 'axis_chart', 0, 15, 10, 9],
  ['deals_by_stage_donut', 'donut_chart', 10, 15, 10, 9],
  ['leads_by_source', 'donut_chart', 0, 24, 10, 9],
  ['deals_by_source', 'donut_chart', 10, 24, 10, 9],
  ['deals_by_territory', 'axis_chart', 0, 33, 10, 9],
  ['deals_by_salesperson', 'axis_chart', 10, 33, 10, 9],
  ['lost_deal_reasons', 'axis_chart', 0, 42, 20, 9],
].map(([name, type, x, y, w, h]) => ({
  name,
  type,
  layout: { i: name, x, y, w, h },
}))

const TINTS = ['lavender', 'peach', 'sky', 'mint']
// Compares colleagues, so it says nothing to a person who works alone.
const TEAM_WIDGETS = ['deals_by_salesperson']

const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w

/**
 * The widgets in reading order, each with its `place` on the 20-column grid.
 * As on the dashboard, a widget moves up until it meets the one above it, so
 * the stored rows may overlap. `solo` leaves the team's widgets out, and the
 * one beside takes the room.
 */
export function placeWidgets(items, { solo = false } = {}) {
  const gone = (item) => solo && TEAM_WIDGETS.includes(item.name)
  const widgets = items
    .filter((item) => item.layout && !gone(item))
    .map((item) => ({ ...item, place: { ...item.layout } }))
  for (const { layout } of items.filter((item) => item.layout && gone(item))) {
    const beside = widgets.find(
      ({ place }) =>
        place.y === layout.y &&
        (place.x + place.w === layout.x || layout.x + layout.w === place.x),
    )
    if (!beside) continue
    beside.place.x = Math.min(beside.place.x, layout.x)
    beside.place.w += layout.w
  }
  const inOrder = (a, b) => a.place.y - b.place.y || a.place.x - b.place.x
  widgets.sort(inOrder)
  const placed = []
  for (const { place } of widgets) {
    place.w = Math.min(place.w, COLUMNS - place.x)
    place.y = placed
      .filter((other) => overlaps(place, other))
      .reduce((row, other) => Math.max(row, other.y + other.h), 0)
    placed.push(place)
  }
  widgets.sort(inOrder)
  let numbers = 0
  return widgets.map((widget) =>
    widget.type === 'number_chart'
      ? { ...widget, tint: TINTS[numbers++ % TINTS.length] }
      : widget,
  )
}

const DURATIONS = [
  'average_time_to_close_a_lead',
  'average_time_to_close_a_deal',
]
const AMOUNTS = ['average_won_deal_value', 'average_deal_value']

/** Days, with a fraction, as "4d 6h". */
export function durationText(days) {
  const hours = Math.round(Math.abs(days || 0) * 24)
  return `${Math.floor(hours / 24)}d ${hours % 24}h`
}

const plain = (value) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 }).format(value)

/**
 * What a number card says: its value, and the change against the period before
 * with a `tone`: good, bad or none.
 */
export function numberTexts({ name, data }, currency = 'INR') {
  const { prefix = '', suffix = '', deltaSuffix = '' } = data
  const value = Number(data.value) || 0
  const delta = Number(data.delta) || 0
  let print = (number) => `${prefix}${plain(number)}${suffix}`
  let printDelta = (number) =>
    `${deltaSuffix ? '' : prefix}${plain(number)}${deltaSuffix}`
  let title
  if (DURATIONS.includes(name)) print = printDelta = durationText
  if (AMOUNTS.includes(name)) {
    print = printDelta = (number) => shortMoney(Math.round(number), currency)
    title = fullMoney(Math.round(value), currency)
  }
  const size = printDelta(Math.abs(delta))
  // a change too small to print is no change
  const same = size === printDelta(0)
  const better = data.negativeIsBetter ? delta < 0 : delta > 0
  return {
    value: print(value),
    title,
    delta: same ? size : `${delta > 0 ? '+' : '-'}${size}`,
    tone: same ? 'none' : better ? 'good' : 'bad',
  }
}

// The charts' colours, as the page's --chart-categorical-1 to -8 hold them
// (see ReportsPage.vue). The first six are told apart by colour-blind readers
// next to each other; teal and grey are for stages and for what is left over.
const COLORS = ['accent', 'orange', 'green', 'violet', 'amber', 'pink']
const SLOTS = [...COLORS, 'teal', 'gray']
export const colorOf = (colors, name) => colors[SLOTS.indexOf(name)]

// a build may shorten #ffffff to #fff
const channels = (hex) => {
  const digits = hex.replace('#', '')
  const full = digits.length === 3 ? digits.replace(/./g, '$&$&') : digits
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16))
}

/** `color` mixed with `other`; `share` of 1 is all `color`. Both are hex. */
export function mix(color, other, share) {
  const [a, b] = [channels(color), channels(other)]
  if ([...a, ...b].some(Number.isNaN)) return color
  return `#${a
    .map((part, i) => Math.round(part * share + b[i] * (1 - share)))
    .map((part) => part.toString(16).padStart(2, '0'))
    .join('')}`
}

// The Trips board's colours, by the stage's type.
const STAGE_COLORS = {
  Open: 'violet',
  Ongoing: 'amber',
  'On Hold': 'pink',
  Won: 'teal',
  Lost: 'gray',
}

/**
 * One colour per stage. Stages of one type share the board's colour, each next
 * one a step lighter. `typeOf` gives a stage's type; what is no stage, the
 * enquiries before them, has the enquiry's blue.
 */
export function stageColors(names, typeOf, { colors, surface }) {
  const seen = {}
  return Object.fromEntries(
    names.map((name) => {
      const color = STAGE_COLORS[typeOf(name)] || 'accent'
      const step = (seen[color] = (seen[color] ?? -1) + 1)
      const share = Math.max(1 - step * 0.35, 0.3)
      return [name, mix(colorOf(colors, color), surface, share)]
    }),
  )
}

/**
 * A donut's slices, the largest first, with their share of the total. What does
 * not fit in the six colours is added up under `others`.
 */
export function donutSlices(
  { data = [], categoryColumn, valueColumn },
  others,
) {
  const all = data
    .map((row) => ({
      label: String(row[categoryColumn] ?? ''),
      value: Number(row[valueColumn]) || 0,
    }))
    .filter((slice) => slice.value > 0)
    .sort((a, b) => b.value - a.value)
  const most = COLORS.length
  const slices = all
    .slice(0, most)
    .map((slice, i) => ({ ...slice, color: COLORS[i] }))
  if (all.length > most) {
    const value = all.slice(most).reduce((sum, slice) => sum + slice.value, 0)
    slices.push({ label: others, value, color: 'gray' })
    slices.sort((a, b) => b.value - a.value)
  }
  const total = slices.reduce((sum, slice) => sum + slice.value, 0)
  return slices.map((slice) => ({ ...slice, share: slice.value / total }))
}

export const shareText = (share) =>
  share > 0 && share < 0.01 ? '<1%' : `${Math.round(share * 100)}%`

/** Whether a chart has nothing to draw: no rows, or only zeros. */
export function isEmptyChart({ data = [], series = [] }) {
  return !data.some((row) => series.some(({ name }) => Number(row[name])))
}

/** The rows with `label` where the server has no name to put under a bar. */
export const withLabel = (rows, key, label) =>
  rows.map((row) => (row[key] ? row : { ...row, [key]: label }))

const MONEY_SERIES = ['forecasted', 'actual', 'value']

/**
 * Adds the page's look to the chart options CRM makes from a widget: our
 * colours, 12px axis labels, and amounts written as money. `barColors` colours
 * the bars one by one, by their label.
 */
export function dressAxisChart(props, { colors, currency, barColors }) {
  const names = [...props.y, ...(props.y2 || [])]
  const amounts = (list) => list?.every((name) => MONEY_SERIES.includes(name))
  const axis = (options, list) => ({
    ...options,
    ...(amounts(list) && { format: (value) => shortMoney(value, currency) }),
    echartOptions: {
      // no "0.5 trip requests"
      ...(list && !amounts(list) && { minInterval: 1 }),
      ...options?.echartOptions,
      axisLabel: { ...options?.echartOptions?.axisLabel, fontSize: 12 },
    },
  })
  return {
    ...props,
    data: isEmptyChart({
      data: props.data,
      series: names.map((name) => ({ name })),
    })
      ? []
      : props.data,
    seriesConfig: Object.fromEntries(
      names.map((name, i) => [
        name,
        {
          ...props.seriesConfig[name],
          color: colors[i % COLORS.length],
          format: MONEY_SERIES.includes(name)
            ? (value) => fullMoney(value, currency)
            : plain,
          ...(barColors && {
            echartOptions: {
              itemStyle: { color: ({ name: bar }) => barColors[bar] },
            },
          }),
        },
      ]),
    ),
    // across, the stages name themselves and a title would sit on the numbers
    xAxis: {
      ...axis(props.xAxis),
      ...(props.horizontal && { title: undefined }),
    },
    yAxis: axis(props.yAxis, props.y),
    ...(props.y2 && { y2Axis: axis(props.y2Axis, props.y2) }),
    // room for the larger labels
    echartOptions: {
      ...props.echartOptions,
      grid: { bottom: 4, ...props.echartOptions?.grid },
    },
  }
}
