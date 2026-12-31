// The shape of a screen check, and a quick test that the frame of the app opens.
// Sample data: base.seed.py. How to run it: .claude/skills/pranele-check/SKILL.md
const MANAGER = 'asha@check.example'
const USER = 'kiran@check.example'

export const info = {
  title: 'App frame: screen check',
  where: 'Separate local test site with made-up people and records.',
  summary: 'The app opens for a manager and a sales user, at four widths, light and dark.',
}

const fits = (t) =>
  t.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)

export const cases = [
  {
    id: 'TC01',
    title: 'The list of enquiries',
    as: 'Asha, Sales Manager',
    steps: [{ step: 'Open the enquiries', expected: 'The sample records, in light and dark' }],
    async run(t) {
      await t.login(MANAGER)
      for (const colorScheme of ['light', 'dark']) {
        await t.page.emulateMedia({ colorScheme })
        await t.open('/leads/view/list')
        await t.page.getByText('Gupta family').first().waitFor()
        const theme = await t.page.evaluate(() => document.documentElement.dataset.theme)
        t.check(`The theme is ${colorScheme}`, theme === colorScheme, theme)
        await t.shot(`Enquiries, ${colorScheme}`)
      }
    },
  },
  {
    id: 'TC02',
    title: 'Every width',
    as: 'Kiran, Sales User',
    steps: [{ step: 'Open the enquiries at 360, 768, 1024 and 1360', expected: 'Nothing sticks out' }],
    async run(t) {
      await t.login(USER)
      for (const width of [360, 768, 1024, 1360]) {
        await t.page.setViewportSize({ width, height: 800 })
        await t.open('/leads/view/list')
        t.check(`Fits at ${width}`, await fits(t))
        await t.shot(`Enquiries at ${width}`)
      }
    },
  },
]
