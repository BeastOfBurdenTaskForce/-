type ProxyItem = [string, string]

const parseProxyConfig = (proxy?: string) => {
  if (!proxy) return []

  try {
    const parsed = JSON.parse(proxy.replace(/'/g, '"'))
    return Array.isArray(parsed) ? (parsed as ProxyItem[]) : []
  } catch {
    return []
  }
}

export const createProxy = (proxy?: string) => {
  return parseProxyConfig(proxy).reduce<Record<string, object>>((acc, item) => {
    const [prefix, target] = item
    if (!prefix || !target) return acc

    acc[prefix] = {
      target,
      changeOrigin: true,
      secure: false,
      rewrite: (path: string) => path,
    }
    return acc
  }, {})
}
