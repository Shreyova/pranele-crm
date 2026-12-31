<!-- The people of the agency. The owner adds, changes and removes them. -->
<template>
  <SettingsPage
    :title="__('Team')"
    :page="page"
    :failure="failure"
    :readOnly="Boolean(page.data?.name) && !mayEdit"
  >
    <template v-if="page.data?.name && mayEdit" #actions>
      <Button
        variant="solid"
        iconLeft="lucide-plus"
        :label="__('Add user')"
        @click="adding = true"
      />
    </template>
    <ManyAgencies v-if="!page.data.name" />
    <template v-else>
      <p v-if="mode" class="text-base text-ink-gray-7">{{ mode }}</p>
      <TripCardBox :title="__('People')">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[480px] text-left text-base">
            <thead class="text-sm text-ink-gray-6">
              <tr>
                <th scope="col">{{ __('Full name') }}</th>
                <th scope="col">{{ __('User') }}</th>
                <th v-if="mayEdit" scope="col">{{ __('Role') }}</th>
                <th v-if="mayEdit" scope="col">
                  <span class="sr-only">{{ __('Actions') }}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in people" :key="row.user">
                <td>
                  <span class="flex items-center gap-2 text-ink-gray-9">
                    <Avatar size="sm" :label="row.name" :image="row.image" />
                    {{ row.name }}
                  </span>
                </td>
                <td class="text-ink-gray-7">{{ row.user }}</td>
                <td v-if="mayEdit">
                  <Select
                    class="w-28"
                    :modelValue="row.role"
                    :options="ROLES"
                    :disabled="busy"
                    :aria-label="__('Role of {0}', [row.name])"
                    @update:modelValue="(role) => setRole(row, role)"
                  />
                </td>
                <td v-if="mayEdit" class="text-right">
                  <Button
                    v-if="row.user !== user"
                    variant="ghost"
                    icon="lucide-trash-2"
                    :disabled="busy"
                    :aria-label="__('Remove {0}', [row.name])"
                    @click="removing = row"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </TripCardBox>
      <p v-if="mayEdit" class="text-p-sm text-ink-gray-6">
        {{
          __(
            'An owner sees everything, private details too. Staff see the enquiries and trips given to them.',
          )
        }}
      </p>
    </template>
  </SettingsPage>
  <PersonSheet
    v-if="adding"
    :agency="page.data.name"
    @close="adding = false"
    @saved="onAdded"
  />
  <Dialog
    v-if="removing"
    :open="true"
    size="sm"
    :title="__('Remove {0} from the agency?', [removing.name])"
    :message="
      __('They can no longer sign in. Their enquiries and trips stay here.')
    "
    :actions="[
      { label: __('Keep'), onClick: () => (removing = null) },
      {
        label: __('Remove'),
        variant: 'solid',
        theme: 'red',
        onClick: remove,
      },
    ]"
    @update:open="(open) => !open && (removing = null)"
  />
</template>

<script setup>
import { sessionStore } from '@/stores/session'
import { usersStore } from '@/stores/users'
import { Avatar, Button, Dialog, Select } from 'frappe-ui'
import { computed, ref } from 'vue'
import { count } from '../api'
import { serverMessage } from '../enquiry/enquiry'
import { useCard } from '../today/useToday'
import { notify } from '../trip/notify'
import TripCardBox from '../trip/TripCardBox.vue'
import ManyAgencies from './ManyAgencies.vue'
import PersonSheet from './PersonSheet.vue'
import SettingsPage from './SettingsPage.vue'
import { modeOf } from './settings'
import { changeRole, removePerson, useAgency } from './useSettings'

const ROLES = ['Staff', 'Owner'].map((value) => ({ label: __(value), value }))

const store = usersStore()
const { user } = sessionStore()
const mayEdit = store.isManager()
const page = useAgency()
const packages = useCard(() => count('Tour Package', { active: 1 }))

// the server gives the table to owners only; staff know who their colleagues are
const people = computed(() => {
  const rows = mayEdit
    ? page.data.users || []
    : store.crmUsers.map(({ name }) => ({ user: name }))
  return rows.map((row) => {
    const known = store.getUser(row.user)
    return {
      user: row.user,
      role: row.role || 'Staff',
      name: row.full_name || known?.full_name || row.user,
      image: known?.user_image,
    }
  })
})
const mode = computed(() =>
  packages.data === null ? '' : modeOf(people.value.length, packages.data),
)

const busy = ref(false)
const failure = ref('')
async function run(change, done) {
  busy.value = true
  failure.value = ''
  try {
    await change()
    notify.success(done)
  } catch (error) {
    failure.value = serverMessage(error, __('The change could not be saved.'))
  }
  // also after a failure: the role that was picked is not the one saved
  await refresh()
  busy.value = false
}
const refresh = () => Promise.all([page.reload(), store.users.reload()])

const setRole = (row, role) =>
  role !== row.role &&
  run(
    () => changeRole({ user: row.user, role, agency: page.data.name }),
    __('Saved'),
  )

const removing = ref(null)
function remove() {
  const row = removing.value
  removing.value = null
  return run(
    () => removePerson({ user: row.user, agency: page.data.name }),
    __('{0} removed', [row.name]),
  )
}

const adding = ref(false)
function onAdded() {
  adding.value = false
  refresh()
}
</script>

<style scoped>
th {
  padding: 8px;
  font-weight: 500;
}
td {
  height: var(--pranele-size-row);
  padding: 0 8px;
}
tbody tr {
  border-top: 1px solid var(--pranele-border);
}
</style>
