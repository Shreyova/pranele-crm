// Pranele: the travel desk's pages inside CRM, and its menu.
// Everything Pranele adds to the CRM frontend lives in this folder, so an
// upstream sync touches only one-line hooks in router.js, AppSidebar.vue, layouts.js (the
// desktop shell), main.js
// (theme.css, the Pranele Blue accent), Deal.vue and Activities.vue.

// One entry per travel doctype that gets a list and a record page in CRM.
// `route` is the list's route name (and its breadcrumb); `record` the record's.
export const travelPages = [
  {
    doctype: 'Price Request',
    path: 'price-requests',
    route: 'Price Requests',
    label: 'Price Requests',
    record: 'Price Request',
    icon: 'tag',
  },
  {
    doctype: 'Travel Quote',
    path: 'quotes',
    route: 'Quotes',
    record: 'Quote',
    icon: 'file-text',
  },
  {
    doctype: 'Tour Package',
    path: 'packages',
    route: 'Packages',
    record: 'Package',
    icon: 'package',
  },
  {
    doctype: 'Trip',
    path: 'trips',
    route: 'Trips',
    record: 'Trip',
    icon: 'plane',
  },
  {
    doctype: 'Booking Request',
    path: 'booking-requests',
    route: 'Booking Requests',
    label: 'Booking Requests',
    record: 'Booking Request',
    icon: 'calendar-check',
  },
  {
    doctype: 'Trip Issue',
    path: 'concerns',
    route: 'Concerns',
    label: 'Traveller Concerns',
    record: 'Traveller Concern',
    icon: 'life-buoy',
  },
  {
    doctype: 'Travel Supplier',
    path: 'suppliers',
    route: 'Suppliers',
    record: 'Supplier',
    icon: 'truck',
  },
  {
    doctype: 'Rate Contract',
    path: 'rate-contracts',
    route: 'Rate Contracts',
    label: 'Rate Contracts',
    record: 'Rate Contract',
    icon: 'receipt',
  },
  {
    doctype: 'Travel Agency',
    path: 'agencies',
    route: 'Agencies',
    record: 'Agency',
    icon: 'briefcase',
  },
  {
    doctype: 'Agency Application',
    path: 'agency-applications',
    route: 'Agency Applications',
    label: 'Agency Applications',
    record: 'Agency Application',
    icon: 'file-check',
  },
]

// The pages of the Settings module: /crm/settings/<path>. `for` is as in the
// menu below; `team` is for more than one person. `summary` is the line on its
// card.
export const settingsHome = 'Settings'
export const settingsPages = [
  {
    path: 'agency',
    route: 'Agency Settings',
    label: 'Agency',
    icon: 'briefcase',
    hue: 'green',
    summary: 'Name, logo, GST number and contact details',
  },
  {
    path: 'team',
    route: 'Team',
    label: 'Team',
    icon: 'users',
    hue: 'blue',
    team: true,
    summary: 'Who works here, as owner or staff',
  },
  {
    path: 'trip-messages',
    route: 'Trip Messages',
    label: 'Trip messages',
    icon: 'send',
    hue: 'violet',
    for: 'admin',
    summary: 'When clients and suppliers hear from you',
  },
  {
    path: 'stages',
    route: 'Stages and Reasons',
    label: 'Stages and reasons',
    icon: 'list-checks',
    hue: 'amber',
    summary: 'The steps of a trip, and why one is lost',
  },
  {
    path: 'lead-sources',
    route: 'Lead Sources',
    label: 'Lead sources',
    icon: 'compass',
    hue: 'teal',
    summary: 'Where enquiries come from',
  },
  {
    path: 'email-and-whatsapp',
    route: 'Email and WhatsApp',
    label: 'Email and WhatsApp',
    icon: 'mail',
    hue: 'pink',
    for: 'manager',
    summary: 'Accounts and templates for messages',
  },
  {
    path: 'phone',
    route: 'Phone Settings',
    label: 'Phone',
    icon: 'phone',
    hue: 'orange',
    summary: 'Twilio and Exotel for calls',
  },
  {
    path: 'response-times',
    route: 'Response Times',
    label: 'Response times',
    icon: 'timer',
    hue: 'red',
    for: 'manager',
    summary: 'How soon an enquiry gets an answer',
  },
]

// The day's numbers and follow-ups, over all the records above.
export const todayPage = {
  path: 'today',
  route: 'Today',
  label: 'Briefing',
  icon: 'sun',
}

// Enquiries, trip requests and trips together, by stage.
export const boardPages = [
  { path: 'all-trips', route: 'All Trips', label: 'All trips', icon: 'map' },
  {
    path: 'my-trips',
    route: 'My Trips',
    label: 'Mine',
    icon: 'user',
    props: { mine: true },
  },
  {
    path: 'departures',
    route: 'Departures',
    icon: 'plane-takeoff',
    props: { departures: true },
  },
]

// Everyone that clients travel with, over all clients.
export const travellersPage = {
  path: 'travellers',
  route: 'Travellers',
  icon: 'id-card',
}

export function travelPage(doctype) {
  return travelPages.find((page) => page.doctype === doctype)
}

// The menu, as the design system's modules: each is an icon in the main rail
// (a section in the phone's drawer), and its items are the lists beside the work.
// `hue` is the module's status colour; `pinned` modules sit below the rail's line.
// An item names a route; a route this build does not have is left out.
// An item `under` another is not in the menu: that other item is marked instead.
// `group` starts a labelled group of items in the sub-rail.
// `for: 'admin'` items show only to the Pranele admin (System Manager);
// `for: 'manager'` items also to agency owners (Sales Manager). `team` items are
// left out for a person who works alone. `home` is a module's own first page.
export const modules = [
  {
    name: 'Today',
    icon: 'sun',
    hue: 'amber',
    items: [
      { route: 'Today' },
      { route: 'Home' },
      { route: 'Tasks', group: 'Follow-Ups' },
      { route: 'Notes', group: 'Follow-Ups' },
      { route: 'Call Logs', group: 'Follow-Ups' },
    ],
  },
  {
    name: 'Trips',
    icon: 'map',
    hue: 'blue',
    items: [
      { route: 'All Trips' },
      // switches and filters of the Trips page, not places of their own
      { route: 'My Trips', under: 'All Trips' },
      { route: 'Departures', under: 'All Trips' },
      { route: 'Leads', label: 'Enquiries', under: 'All Trips' },
      { route: 'Deals', label: 'Trip Requests', under: 'All Trips' },
      { route: 'Trips', under: 'All Trips' },
      { route: 'Quotes' },
      { route: 'Concerns' },
    ],
  },
  {
    name: 'Clients',
    icon: 'contact',
    hue: 'pink',
    items: [
      { route: 'Contacts', label: 'All clients' },
      { route: 'Organizations', label: 'Families and companies' },
      { route: 'Travellers' },
    ],
  },
  {
    name: 'Suppliers',
    icon: 'building-complex',
    hue: 'teal',
    items: [
      { route: 'Suppliers', label: 'All suppliers' },
      { route: 'Price Requests', label: 'Price requests' },
      { route: 'Booking Requests', label: 'Bookings to confirm' },
      { route: 'Rate Contracts', label: 'Rate contracts' },
    ],
  },
  {
    name: 'Packages',
    icon: 'package',
    hue: 'violet',
    items: [{ route: 'Packages', label: 'All packages' }],
  },
  {
    name: 'Reports',
    icon: 'chart-column',
    hue: 'orange',
    pinned: true,
    items: [{ route: 'Dashboard', label: 'Reports', team: true }],
  },
  {
    name: 'Settings',
    icon: 'settings',
    hue: 'gray',
    pinned: true,
    home: settingsHome,
    items: [
      ...settingsPages.map(({ route, for: role, team }) => ({
        route,
        for: role,
        team,
      })),
      { route: 'Agencies', for: 'admin', group: 'All agencies' },
      {
        route: 'Agency Applications',
        for: 'admin',
        label: 'Applications',
        group: 'All agencies',
      },
    ],
  },
]

// The list each record page belongs to, so its module stays selected.
const recordLists = {
  'Trip Page': 'All Trips',
  Lead: 'Leads',
  Deal: 'Deals',
  Contact: 'Contacts',
  Organization: 'Organizations',
  'Client Travellers': 'Contacts',
  'Dashboard Layout': 'Dashboard',
  ...Object.fromEntries(travelPages.map((page) => [page.record, page.route])),
}

// The list route a page belongs to: its own for a list, its list's for a record.
export function listRoute(routeName) {
  return recordLists[routeName] || routeName
}

// Tabs on the trip request (CRM Deal) page: the travel records made for it.
// `name` is the tab's title; `link` the field that points at the trip request;
// `details` the fields shown under each record's title.
export const dealTabs = [
  {
    name: 'Quotes',
    doctype: 'Travel Quote',
    link: 'deal',
    icon: 'file-text',
    details: ['version'],
  },
  {
    name: 'Price Requests',
    doctype: 'Price Request',
    link: 'deal',
    icon: 'tag',
    details: ['service_type', 'chosen_price'],
  },
  {
    name: 'Trips',
    doctype: 'Trip',
    link: 'deal',
    icon: 'plane',
    details: ['travel_from', 'selling_price'],
  },
]

export function dealTab(name) {
  return dealTabs.find((tab) => tab.name === name)
}

// The name a list's breadcrumb shows: the same as its sidebar entry.
export function routeLabel(routeName) {
  const item = modules
    .flatMap((module) => module.items)
    .find((item) => item.route === routeName && item.label)
  return (
    item?.label ||
    travelPages.find((page) => page.route === routeName)?.label ||
    routeName
  )
}
