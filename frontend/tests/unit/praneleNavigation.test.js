import {
  menuKey,
  menuSections,
  sectionFor,
  subRailGroups,
} from '@/pranele/navigation'
import { modules, routeLabel, travelPages } from '@/pranele/pages'

const links = [
  'Home',
  'Dashboard',
  'Leads',
  'Deals',
  'Contacts',
  'Organizations',
  'Notes',
  'Tasks',
  'Call Logs',
].map((route) => ({ label: route, icon: route, route }))
const all = () => true
const names = (sections) => sections.map((section) => section.name)

describe('menuSections', () => {
  it('keeps every list reachable, each in one module', () => {
    const routes = modules.flatMap((m) => m.items.map((item) => item.route))
    expect(new Set(routes).size).toBe(routes.length)
    // Home opens Today
    const pages = links.filter((link) => link.route !== 'Home')
    for (const { route } of [...pages, ...travelPages]) {
      expect(routes).toContain(route)
    }
  })

  it('shows the settings by role', () => {
    const items = (role) =>
      menuSections(links, all, role)
        .find((section) => section.name === 'Settings')
        .views.map((view) => view.label)
    expect(items({ solo: true })).toEqual([
      'Agency',
      'Stages and reasons',
      'Lead sources',
      'Phone',
    ])
    expect(items({})).toContain('Team')
    expect(items({ manager: true })).toEqual([
      'Agency',
      'Team',
      'Stages and reasons',
      'Lead sources',
      'Email and WhatsApp',
      'Phone',
      'Response times',
    ])
    expect(items({ admin: true })).toEqual(
      expect.arrayContaining(['Trip messages', 'Agencies', 'Applications']),
    )
  })

  it('leaves out a module with no route or link', () => {
    const phone = links.filter((link) => link.route !== 'Dashboard')
    expect(names(menuSections(phone, all))).not.toContain('Reports')
    const noPackages = (route) => route !== 'Packages'
    expect(names(menuSections(links, noPackages))).not.toContain('Packages')
  })
})

describe('sectionFor', () => {
  const sections = menuSections(links, all)
  it.each([
    ['Leads', 'Trips'],
    ['Lead', 'Trips'],
    ['Trip', 'Trips'],
    ['Client Travellers', 'Clients'],
    ['Price Request', 'Suppliers'],
    ['Dashboard', 'Reports'],
    ['Settings', 'Settings'],
    ['Phone Settings', 'Settings'],
  ])('puts %s in %s', (route, name) => {
    expect(sectionFor(sections, route).name).toBe(name)
  })
  it('keeps Team in Settings for one who works alone', () => {
    const alone = menuSections(links, all, { solo: true })
    expect(sectionFor(alone, 'Team').name).toBe('Settings')
  })
  it('leaves Reports out for one who works alone', () => {
    const alone = menuSections(links, all, { solo: true })
    expect(names(alone)).not.toContain('Reports')
  })
  it('has none for a page outside the menu', () => {
    expect(sectionFor(sections, 'Data Imports')).toBeUndefined()
  })
})

describe('the Trips menu', () => {
  const trips = menuSections(links, all).find(({ name }) => name === 'Trips')

  it('has each place once, without what the page itself switches', () => {
    expect(trips.views.map((view) => view.label)).toEqual([
      'All trips',
      'Quotes',
      'Traveller Concerns',
    ])
  })

  it('marks All trips on the lists tucked under it', () => {
    expect(menuKey(trips, 'Leads')).toBe('All Trips')
    expect(menuKey(trips, 'Departures')).toBe('All Trips')
    expect(menuKey(trips, 'Quotes')).toBe('Quotes')
  })
})

describe('subRailGroups', () => {
  const sections = menuSections(links, all)
  const section = (name) => sections.find((s) => s.name === name)
  const view = { name: 'v1', label: 'Hot', route_name: 'Leads' }

  it('groups items under their labels', () => {
    const groups = subRailGroups(section('Today'))
    expect(groups.map((g) => [g.label, g.items.length])).toEqual([
      [undefined, 1],
      ['Follow-Ups', 3],
    ])
  })

  it('adds saved views only to the module of their list', () => {
    const views = { publicViews: [view] }
    const last = subRailGroups(section('Trips'), views).at(-1)
    expect(last.label).toBe('Public Views')
    expect(last.items[0].to).toEqual({
      name: 'Leads',
      params: { viewType: 'list' },
      query: { view: 'v1' },
    })
    expect(
      subRailGroups(section('Clients'), views).map((g) => g.label),
    ).toEqual([undefined])
  })

  it('gives a saved view its name as text, as the address has it', () => {
    const views = { publicViews: [{ ...view, name: 12 }] }
    const [item] = subRailGroups(section('Trips'), views).at(-1).items
    expect(item.key).toBe('12')
  })

  it('is empty when there is only one place to go', () => {
    expect(subRailGroups(section('Reports'))).toEqual([])
    expect(subRailGroups(undefined)).toEqual([])
  })
})

it('names a list the same in the breadcrumb and the menu', () => {
  expect(routeLabel('Leads')).toBe('Enquiries')
  expect(routeLabel('Concerns')).toBe('Traveller Concerns')
})
