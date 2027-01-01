import { Avatar } from 'frappe-ui'

// Initials in soft colours instead of grey, always the same one for a name.
const THEMES = ['blue', 'violet', 'green', 'amber']

export function avatarTheme(label) {
  if (!label) return 'gray'
  let sum = 0
  for (const letter of String(label)) {
    sum = (sum * 31 + letter.codePointAt(0)) % 9973
  }
  return THEMES[sum % THEMES.length]
}

// Frappe UI's default is grey; one place here instead of a prop on each avatar.
export function colourAvatars(avatar = Avatar) {
  avatar.props.theme = {
    ...avatar.props.theme,
    default: (props) => avatarTheme(props.label),
  }
}
