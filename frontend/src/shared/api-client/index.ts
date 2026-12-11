import axios from 'axios'
import { env } from '@/constants'

/** Axios instance for the future real backend. Mock services do not use it yet. */
export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
})

export const orvalMutator = async <T>(
  config: Parameters<typeof apiClient.request>[0],
): Promise<T> => {
  const response = await apiClient.request<T>(config)
  return response.data
}
