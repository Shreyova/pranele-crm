// Pranele: the travel desk's pages inside CRM, and Sri's menu groups.
// Everything Pranele adds to the CRM frontend lives in this folder, so an
// upstream sync touches only one-line hooks in router.js, AppSidebar.vue, main.js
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

// Settings doctypes (one record each) that get a single page in CRM.
export const settingsPages = [
  {
    doctype: 'Travel CRM Settings',
    path: 'travel-settings',
    route: 'Travel Settings',
    label: 'Travel Settings',
    icon: 'settings',
  },
]

export function travelPage(doctype) {
  return (
    travelPages.find((page) => page.doctype === doctype) ||
    settingsPages.find((page) => page.doctype === doctype)
  )
}

// Sri's grouping: sales and pricing from the first enquiry to the approved
// quote, then the trip itself, then suppliers. CRM's follow-ups come last.
// An item names a route; a route this build does not have is left out.
// `for: 'admin'` items show only to the Pranele admin (System Manager);
// `for: 'manager'` items also to agency owners (Sales Manager), with
// `ownLabel` as their label for owners.
export const menuGroups = [
  { name: null, items: [{ route: 'Home' }, { route: 'Dashboard' }] },
  {
    name: 'Sales & Pricing',
    icon: 'indian-rupee',
    items: [
      { route: 'Leads', label: 'Enquiries' },
      { route: 'Deals', label: 'Trip Requests' },
      { route: 'Organizations', label: 'Families & Companies' },
      { route: 'Contacts', label: 'Clients' },
      { route: 'Price Requests' },
      { route: 'Quotes' },
      { route: 'Packages' },
    ],
  },
  {
    name: 'Trips',
    icon: 'plane',
    items: [
      { route: 'Trips' },
      { route: 'Booking Requests' },
      { route: 'Concerns' },
    ],
  },
  {
    name: 'Suppliers',
    icon: 'truck',
    items: [{ route: 'Suppliers' }, { route: 'Rate Contracts' }],
  },
  {
    name: 'Agency',
    icon: 'building',
    items: [
      { route: 'Agencies', for: 'manager', ownLabel: 'My Agency' },
      { route: 'Agency Applications', for: 'admin' },
      { route: 'Travel Settings', for: 'admin' },
    ],
  },
  {
    name: 'Follow-Ups',
    icon: 'list-checks',
    opened: false,
    items: [{ route: 'Tasks' }, { route: 'Notes' }, { route: 'Call Logs' }],
  },
]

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
  const item = menuGroups
    .flatMap((group) => group.items)
    .find((item) => item.route === routeName && item.label)
  return (
    item?.label ||
    travelPages.find((page) => page.route === routeName)?.label ||
    routeName
  )
}
