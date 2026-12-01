import { request } from '../api/http'
import { usePolling } from './usePolling'

const CHECK_EVERY_MS = 10000

export function useBackendStatus() {
  const { data, error } = usePolling(() => request('/api/resumen'), CHECK_EVERY_MS)
  return Boolean(data) && !error
}
