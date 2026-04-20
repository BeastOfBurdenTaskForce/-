const truthy = ['true', '1', 'yes', 'on']
const falsy = ['false', '0', 'no', 'off']

const normalizeValue = (value: string) => value.trim().replace(/^['"]|['"]$/g, '')

const parseValue = (value: string) => {
  const normalized = normalizeValue(value)
  const lowered = normalized.toLowerCase()

  if (truthy.includes(lowered)) return true
  if (falsy.includes(lowered)) return false
  if (/^-?\d+(\.\d+)?$/.test(normalized)) return Number(normalized)

  return normalized
}

export const wrapperEnv = <T extends Record<string, string>>(envConf: T) => {
  return Object.fromEntries(
    Object.entries(envConf).map(([key, value]) => [key, parseValue(value)])
  ) as {
    [K in keyof T]: string | number | boolean
  }
}
