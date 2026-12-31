import {
  boardPages,
  settingsPages,
  todayPage,
  travelPages,
  travellersPage,
} from './pages'

// Pages with screens of their own, instead of the plain list and record.
const screens = {
  'Booking Request': {
    list: () => import('./trip/bookings/OpenBookingsPage.vue'),
  },
  'Rate Contract': {
    list: () => import('./rates/ContractsPage.vue'),
    record: () => import('./rates/ContractPage.vue'),
  },
  'Price Request': {
    list: () => import('./prices/RequestsPage.vue'),
    record: () => import('./prices/RequestPage.vue'),
  },
  'Tour Package': {
    list: () => import('./packages/PackagesPage.vue'),
    record: () => import('./packages/PackagePage.vue'),
  },
  'Travel Supplier': {
    list: () => import('./suppliers/SuppliersPage.vue'),
    record: () => import('./suppliers/SupplierPage.vue'),
  },
}

// A list and a record route per travel page: /crm/quotes, /crm/quotes/<name>.
export const travelRoutes = [
  {
    path: `/${todayPage.path}`,
    name: todayPage.route,
    component: () => import('./today/TodayPage.vue'),
  },
  ...boardPages.map((page) => ({
    path: `/${page.path}`,
    name: page.route,
    component: () => import('./board/BoardPage.vue'),
    props: page.props || {},
  })),
  // one trip, from any of its records: /crm/all-trips/request/<name>
  {
    path: '/all-trips/:kind(enquiry|request|trip)/:name',
    name: 'Trip Page',
    component: () => import('./trip/TripPage.vue'),
    props: true,
  },
  ...travelPages.flatMap((page) => [
    {
      alias: `/${page.path}`,
      path: `/${page.path}/view/:viewType?`,
      name: page.route,
      component:
        screens[page.doctype]?.list || (() => import('./TravelList.vue')),
      props: screens[page.doctype]?.list ? false : { doctype: page.doctype },
    },
    {
      path: `/${page.path}/:name`,
      name: page.record,
      component:
        screens[page.doctype]?.record || (() => import('./TravelRecord.vue')),
      props: screens[page.doctype]?.record
        ? true
        : (route) => ({ doctype: page.doctype, name: route.params.name }),
    },
  ]),
  // a settings doctype's one record: /crm/travel-settings
  ...settingsPages.map((page) => ({
    path: `/${page.path}`,
    name: page.route,
    component: () => import('./TravelRecord.vue'),
    props: { doctype: page.doctype, name: page.doctype },
  })),
  {
    path: `/${travellersPage.path}`,
    name: travellersPage.route,
    component: () => import('./clients/TravellersPage.vue'),
  },
  // the button that CRM form scripts add still leads here
  {
    path: '/contacts/:name/travellers',
    name: 'Client Travellers',
    redirect: ({ params }) => ({
      name: 'Contact',
      params: { contactId: params.name },
      hash: '#travellers',
    }),
  },
]
