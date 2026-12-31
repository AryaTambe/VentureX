export function parseBirthDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null
  }

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  return date
}

export function formatBirthDate(value) {
  const date = parseBirthDate(value)

  if (!date) {
    return ''
  }

  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function calculateAge(value, today = new Date()) {
  const birthDate = parseBirthDate(value)

  if (!birthDate) {
    return null
  }

  const currentDate = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  if (birthDate > currentDate) {
    return null
  }

  let age = currentDate.getFullYear() - birthDate.getFullYear()
  if (
    currentDate.getMonth() < birthDate.getMonth() ||
    (currentDate.getMonth() === birthDate.getMonth() &&
      currentDate.getDate() < birthDate.getDate())
  ) {
    age -= 1
  }

  return age
}
