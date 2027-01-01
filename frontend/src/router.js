import { createRouter, createWebHistory, START_LOCATION } from 'vue-router'
import { usersStore } from '@/stores/users'
import { sessionStore } from '@/stores/session'
import { viewsStore } from '@/stores/views'
import { getLandingPage, landingRoute, viewRoute } from '@/utils/landingPage'
import { travelRoutes } from '@/pranele/routes'
import { nameTab } from '@/pranele/shell/pageTitle'
import { paintSection } from '@/pranele/shell/sectionColour'
import { tripPageFor } from '@/pranele/trip/tripPage'

let setupChecked = false

// sent with the page boot, so the redirect needs no request and nothing renders first
function needsSetup() {
  return Boolean(window.crm_setup_pending)
}

function getSetupRedirect(to) {
  if (to.name === 'Setup') return needsSetup() ? null : { name: 'Home' }
  if (setupChecked) return null
  setupChecked = true
  return needsSetup() ? { name: 'Setup' } : null
}

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/pages/Home.vue'),
  },
  {
    path: '/notifications',
    name: 'Notifications',
    component: () => import('@/pages/MobileNotification.vue'),
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/pranele/reports/ReportsPage.vue'),
  },
  {
    // where an admin arranges the widgets of the Reports page
    path: '/dashboard/layout',
    name: 'Dashboard Layout',
    component: () => import('@/pages/Dashboard.vue'),
  },
  {
    alias: '/leads',
    path: '/leads/view/:viewType?',
    name: 'Leads',
    component: () => import('@/pages/Leads.vue'),
  },
  {
    path: '/leads/:leadId',
    name: 'Lead',
    component: () => import(`@/pages/${handleMobileView('Lead')}.vue`),
    props: true,
  },
  {
    alias: '/deals',
    path: '/deals/view/:viewType?',
    name: 'Deals',
    component: () => import('@/pages/Deals.vue'),
  },
  {
    path: '/deals/:dealId',
    name: 'Deal',
    component: () => import(`@/pages/${handleMobileView('Deal')}.vue`),
    props: true,
  },
  {
    alias: '/notes',
    path: '/notes/view/:viewType?',
    name: 'Notes',
    component: () => import('@/pages/Notes.vue'),
  },
  {
    alias: '/tasks',
    path: '/tasks/view/:viewType?',
    name: 'Tasks',
    component: () => import('@/pages/Tasks.vue'),
  },
  {
    alias: '/contacts',
    path: '/contacts/view/:viewType?',
    name: 'Contacts',
    component: () => import('@/pranele/clients/ClientsPage.vue'),
  },
  {
    path: '/contacts/:contactId',
    name: 'Contact',
    component: () => import('@/pranele/clients/ClientPage.vue'),
    props: true,
  },
  {
    alias: '/organizations',
    path: '/organizations/view/:viewType?',
    name: 'Organizations',
    component: () => import('@/pranele/clients/FamiliesPage.vue'),
  },
  {
    path: '/organizations/:organizationId',
    name: 'Organization',
    component: () => import('@/pranele/clients/FamilyPage.vue'),
    props: true,
  },
  {
    alias: '/call-logs',
    path: '/call-logs/view/:viewType?',
    name: 'Call Logs',
    component: () => import('@/pages/CallLogs.vue'),
  },
  {
    alias: '/data-import',
    path: '/data-import/view/:viewType?',
    name: 'Data Imports',
    component: () => import('@/pages/DataImports.vue'),
  },
  // one page across these routes, so an import stays open when its URL changes
  // after the first save
  {
    path: '/data-import/doctype/:doctype?',
    name: 'NewDataImport',
    component: () => import('@/pages/DataImport.vue'),
    meta: { viewKey: 'data-import' },
  },
  {
    path: '/data-import/:importName',
    name: 'DataImport',
    component: () => import('@/pages/DataImport.vue'),
    meta: { viewKey: 'data-import' },
  },
  {
    path: '/welcome',
    name: 'Welcome',
    component: () => import('@/pages/Welcome.vue'),
  },
  {
    path: '/setup',
    name: 'Setup',
    component: () => import('@/pages/Setup.vue'),
  },
  ...travelRoutes, // Pranele: the travel desk's pages
  {
    path: '/:invalidpath',
    name: 'Invalid Page',
    component: () => import('@/pages/InvalidPage.vue'),
  },
  {
    path: '/not-permitted',
    name: 'Not Permitted',
    component: () => import('@/pages/NotPermitted.vue'),
  },
]

const isMobileView = () => window.innerWidth < 768

const handleMobileView = (componentName) => {
  return isMobileView() ? `Mobile${componentName}` : componentName
}

async function mobileHomeRoute() {
  const { views, getDefaultView } = viewsStore()
  await views.promise

  const defaultView = getDefaultView()
  return defaultView ? viewRoute(defaultView) : { name: 'Today' }
}

async function landingPageRoute() {
  const page = getLandingPage()
  if (page === 'Home') return null

  const { views } = viewsStore()
  await views.promise
  return landingRoute(page, views.data, (name) => router.hasRoute(name))
}

let router = createRouter({
  history: createWebHistory('/crm'),
  routes,
})

router.beforeEach(async (to, from, next) => {
  router.previousRoute = from

  const { isLoggedIn } = sessionStore()
  const { users, isCrmUser } = usersStore()

  if (isLoggedIn) {
    const redirect = getSetupRedirect(to)
    if (redirect) return next(redirect)
  }

  if (isLoggedIn && !users.fetched) {
    try {
      await users.promise
    } catch (error) {
      console.error('Error loading users', error)
      if (error?.exc_type !== 'PermissionError') {
        return next(false)
      }
    }
  }

  if (isLoggedIn && to.name !== 'Not Permitted' && !isCrmUser()) {
    next({ name: 'Not Permitted' })
  } else if (to.name === 'Not Permitted' && isLoggedIn && isCrmUser()) {
    next({ name: 'Home' })
  } else if (
    to.name === 'Home' &&
    isLoggedIn &&
    isMobileView() &&
    !to.query.full
  ) {
    next(await mobileHomeRoute())
  } else if (to.name === 'Home' && isLoggedIn && !to.query.full) {
    // Pranele: Today is the start page; /?full=1 still opens CRM's widgets
    const landing = from === START_LOCATION ? await landingPageRoute() : null
    next(landing || { name: 'Today' })
  } else if (!isLoggedIn) {
    window.location.href = '/login?redirect-to=/crm'
  } else if (to.matched.length === 0) {
    next({ name: 'Invalid Page' })
  } else if (tripPageFor(to, from)) {
    next(tripPageFor(to, from)) // Pranele: one page per trip
  } else if (['Deal', 'Lead'].includes(to.name) && !to.hash) {
    let storageKey = to.name === 'Deal' ? 'lastDealTab' : 'lastLeadTab'
    const activeTab = localStorage.getItem(storageKey) || 'activity'
    const hash = '#' + activeTab
    next({ ...to, hash })
  } else if (
    [
      'Leads',
      'Deals',
      'Contacts',
      'Organizations',
      'Notes',
      'Tasks',
      'Call Logs',
      'Data Imports',
    ].includes(to.name) &&
    !to.query?.view
  ) {
    const { views, standardViews, getDefaultView } = viewsStore()
    await views.promise

    const viewType = to.params?.viewType ?? ''
    const standardViewTypes = ['list', 'kanban', 'group_by']

    if (!viewType) {
      const doctypeMap = {
        Leads: 'CRM Lead',
        Deals: 'CRM Deal',
        Contacts: 'Contact',
        Organizations: 'CRM Organization',
        Notes: 'FCRM Note',
        Tasks: 'CRM Task',
        'Call Logs': 'CRM Call Log',
        'Data Imports': 'Data Import',
      }

      const doctype = doctypeMap[to.name]
      let defaultViewType = 'list'

      let globalDefault = getDefaultView(to.name)
      if (globalDefault) {
        defaultViewType = globalDefault.type || 'list'
        if (globalDefault.name && !globalDefault.is_standard) {
          next({
            name: to.name,
            params: { viewType: defaultViewType },
            query: { ...to.query, view: globalDefault.name },
          })
          return
        }
      }

      for (const viewType of standardViewTypes) {
        const standardView = standardViews.value?.[doctype + ' ' + viewType]
        if (standardView?.is_default) {
          defaultViewType = viewType
          break
        }
      }

      next({
        name: to.name,
        params: { viewType: defaultViewType },
        query: to.query,
      })
    } else if (!standardViewTypes.includes(viewType)) {
      const viewNameOrLabel = viewType

      let view = views.data?.find(
        (v) => v.name == viewNameOrLabel || v.label === viewNameOrLabel,
      )

      if (view) {
        next({
          name: to.name,
          params: { viewType: view.type || 'list' },
          query: { ...to.query, view: view.name },
        })
      } else {
        next({
          name: to.name,
          params: { viewType: 'list' },
          query: to.query,
        })
      }
    } else {
      next()
    }
  } else {
    next()
  }
})

// Pranele: the page takes its menu section's colour, and names the browser tab
router.afterEach((to, from) => {
  paintSection(to.name)
  nameTab(to, from)
})

export default router
