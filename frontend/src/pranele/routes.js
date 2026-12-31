import { boardPages, settingsPages, todayPage, travelPages } from './pages'

// Pages with screens of their own, instead of the plain list and record.
const screens = {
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
      props: screens[page.doctype] ? false : { doctype: page.doctype },
    },
    {
      path: `/${page.path}/:name`,
      name: page.record,
      component:
        screens[page.doctype]?.record || (() => import('./TravelRecord.vue')),
      props: screens[page.doctype]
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
  // a client's travellers, IDs and preferences: /crm/contacts/<name>/travellers
  {
    path: '/contacts/:name/travellers',
    name: 'Client Travellers',
    component: () => import('./ClientTravellers.vue'),
    props: true,
  },
]
