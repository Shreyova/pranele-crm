// loaded with the app, as its shortcut has to be heard before Flow's own
import './agent/agentPanel'
import {
  boardPages,
  settingsHome,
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
  // the trip's page has the quote; `full` opens every field of it
  'Travel Quote': {
    beforeEnter: async (to) => {
      if (to.query.full) return true
      const { quoteOnTrip } = await import('./trip/useTrip')
      return (await quoteOnTrip(to.params.name).catch(() => null)) || true
    },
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

const crmScreen = (screen) => ({
  component: () => import('./settings/CrmScreen.vue'),
  props: { screen },
})
const settingsScreens = {
  agency: { component: () => import('./settings/AgencyPage.vue') },
  team: { component: () => import('./settings/TeamPage.vue') },
  'trip-messages': {
    component: () => import('./settings/TripMessagesPage.vue'),
  },
  stages: { component: () => import('./settings/StagesPage.vue') },
  'lead-sources': { component: () => import('./settings/SourcesPage.vue') },
  'email-and-whatsapp': crmScreen('email'),
  phone: crmScreen('phone'),
  'response-times': crmScreen('times'),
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
      beforeEnter: screens[page.doctype]?.beforeEnter,
    },
  ]),
  {
    path: '/settings',
    name: settingsHome,
    component: () => import('./settings/SettingsHome.vue'),
  },
  ...settingsPages.map((page) => ({
    path: `/settings/${page.path}`,
    name: page.route,
    ...settingsScreens[page.path],
  })),
  { path: '/travel-settings', redirect: { name: 'Trip Messages' } },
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
