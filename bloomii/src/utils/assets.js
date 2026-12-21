

export function asset(file) {
  const inlined = typeof window !== 'undefined' && window.__BLOOMII_IMAGES__?.[file]
  return inlined || `${import.meta.env.BASE_URL}images/${file}`
}
