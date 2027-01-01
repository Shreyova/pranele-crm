import { describe, expect, it } from 'vitest'
import { avatarTheme, colourAvatars } from '@/pranele/avatarColours'

describe('avatarTheme', () => {
  it('is always the same for a name, and differs between names', () => {
    expect(avatarTheme('Asha Pillai')).toBe(avatarTheme('Asha Pillai'))
    const names = ['Asha', 'Kiran', 'Leela', 'Ravi', 'Meera', 'Arjun', 'Nina']
    expect(new Set(names.map(avatarTheme)).size).toBeGreaterThan(2)
  })

  it('stays grey without a name', () => {
    expect(avatarTheme('')).toBe('gray')
    expect(avatarTheme(undefined)).toBe('gray')
  })
})

it('gives an avatar its colour by default', () => {
  const avatar = { props: { theme: { default: 'gray' } } }
  colourAvatars(avatar)
  expect(avatar.props.theme.default({ label: 'Asha' })).toBe(
    avatarTheme('Asha'),
  )
})
