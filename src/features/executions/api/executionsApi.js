import { request } from '../../../shared/api/http'

export const executionsApi = {
  // Devuelve el resumen de la última ejecución de transformación
  summary: () => request('/api/resumen'),

  // Log de la última ejecución
  log: () => request('/api/jobs/log').catch(() => ''),

  // Resultado de la última lectura Oracle
  lecturaResult: () => request('/api/jobs/lectura-oracle'),
}
