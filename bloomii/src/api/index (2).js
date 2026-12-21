import { httpApi, API_BASE_URL, ApiError } from './client.js'
import { localApi, CATALOGUE_API_URL } from './local.js'

const hasServer = Boolean(import.meta.env.VITE_API_BASE_URL)

export const api = hasServer ? httpApi : localApi
export const apiMode = api.mode
export const apiBaseUrl = hasServer ? API_BASE_URL : CATALOGUE_API_URL
export { ApiError }
