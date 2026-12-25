const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#F4F7FB"/><text x="200" y="210" font-family="Arial, sans-serif" font-size="22" text-anchor="middle" fill="#64748B">No image</text></svg>`

// Built into the code, so it can never be "not found"
export const PLACEHOLDER = `data:image/svg+xml,${encodeURIComponent(svg)}`

// Use as onError={handleImgError}. Falls back once, then stops.
export function handleImgError(e) {
  const img = e.currentTarget
  if (img.dataset.failed) return
  img.dataset.failed = '1'
  img.src = PLACEHOLDER
}