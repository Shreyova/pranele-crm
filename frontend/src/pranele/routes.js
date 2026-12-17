import { travelPages } from './pages'

// A list and a record route per travel page: /crm/quotes, /crm/quotes/<name>.
export const travelRoutes = travelPages.flatMap((page) => [
  {
    alias: `/${page.path}`,
    path: `/${page.path}/view/:viewType?`,
    name: page.route,
    component: () => import('./TravelList.vue'),
    props: { doctype: page.doctype },
  },
  {
    path: `/${page.path}/:name`,
    name: page.record,
    component: () => import('./TravelRecord.vue'),
    props: (route) => ({ doctype: page.doctype, name: route.params.name }),
  },
])
