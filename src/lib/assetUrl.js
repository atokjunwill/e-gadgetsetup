export const assetUrl = (path) => {
  if (!path || path.startsWith('http') || path.startsWith(import.meta.env.BASE_URL)) return path
  return import.meta.env.BASE_URL + path.replace(/^\//, '')
}