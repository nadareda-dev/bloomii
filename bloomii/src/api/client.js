export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function buildQuery(params = {}) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      search.set(key, String(value))
    }
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}

async function request(path, { signal } = {}) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      signal,
      headers: { Accept: 'application/json' },
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError('We could not reach the Bloomii catalogue. Check your connection and try again.')
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const message =
      payload?.error?.message || `The catalogue answered with an error (${response.status}).`
    throw new ApiError(message, response.status)
  }

  return response.json()
}

/*  the HTTP adapter  */
export const httpApi = {
  mode: 'http',
  baseUrl: API_BASE_URL,

  products: {
    list: ({ q, category, limit } = {}, options) =>
      request(`/products${buildQuery({ q, category, limit })}`, options),
    get: (id, options) => request(`/products/${encodeURIComponent(id)}`, options),
  },

  boxes: {
    list: (options) => request('/boxes', options),
    get: (id, options) => request(`/boxes/${encodeURIComponent(id)}`, options),
  },

  categories: {
    list: (options) => request('/categories', options),
  },

  boxStyles: {
    list: (options) => request('/box-styles', options),
  },

  cardCovers: {
    list: (options) => request('/card-covers', options),
  },

  meta: (options) => request('/meta', options),
}
