import { request } from '../../../shared/api/http'

export const dashboardApi = {
  // Resumen general de la última transformación
  resumen: () => request('/api/resumen'),

  // Tabla Gold: colegios por distrito (leída desde Oracle)
  gold: () => request('/api/gold/COLEGIOS_POR_DISTRITO'),

  // Perfil de la data original
  analisis: () => request('/api/analisis'),
}
