import { postJson, request } from '../../../shared/api/http'

export const jobsApi = {
  // Lanza cada job directamente sobre los endpoints reales del backend
  transformacion: (dataset = 'con-errores', umbral = 0.10) =>
    postJson(`/api/jobs/transformacion?dataset=${encodeURIComponent(dataset)}&umbral=${umbral}`, {}),

  cargaOracle: () => postJson('/api/jobs/carga-oracle', {}),

  lecturaOracle: () => request('/api/jobs/lectura-oracle'),

  pipeline: () => postJson('/api/pipeline', {}),

  // Estado general (usado por useBackendStatus)
  status: () => request('/api/resumen'),
}
