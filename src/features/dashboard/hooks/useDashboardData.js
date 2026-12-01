import { useAsync } from '../../../shared/hooks/useAsync'
import { dashboardApi } from '../api/dashboardApi'

export function useDashboardData() {
  return useAsync(async () => {
    const [resumen, gold] = await Promise.all([
      dashboardApi.resumen(),
      dashboardApi.gold(),
    ])
    return { resumen, gold }
  })
}
