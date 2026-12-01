import { useAsync } from '../../../shared/hooks/useAsync'
import { request } from '../../../shared/api/http'

export default function QualityPage() {
  const { data, loading, error } = useAsync(() => request('/api/analisis'))

  if (loading) return <div className="text-center py-5"><div className="spinner-border" role="status" /></div>
  if (error) return <div className="alert alert-danger">{error}</div>
  if (!data) return <div className="alert alert-info">No hay datos. Lance el job de Transformación primero.</div>

  const validation = data?.validation ?? null
  const dimensions = validation?.dimensions ? Object.entries(validation.dimensions) : []
  const reasons = validation?.reasons ?? []

  return (
    <div>
      <h4 className="mb-4">Calidad de datos</h4>

      {/* KPIs */}
      {validation && (
        <div className="row g-3 mb-4">
          {[
            ['Recibidas', validation.received],
            ['Aceptadas', validation.accepted],
            ['Rechazadas', validation.rejected],
          ].map(([label, value]) => (
            <div className="col-4" key={label}>
              <div className="kpi-card text-center">
                <div className="kpi-label">{label}</div>
                <div className="kpi-value">{value ?? '—'}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rechazos por dimensión */}
      {dimensions.length > 0 && (
        <div className="card mb-4">
          <div className="card-header">Rechazos por dimensión</div>
          <div className="card-body p-0">
            <table className="table table-striped mb-0">
              <thead className="table-dark">
                <tr>
                  <th>Dimensión</th>
                  <th className="text-end">Filas rechazadas</th>
                </tr>
              </thead>
              <tbody>
                {dimensions.map(([dim, count]) => (
                  <tr key={dim}>
                    <td><strong>{dim}</strong></td>
                    <td className="text-end">
                      <span className={`badge ${count > 0 ? 'bg-danger' : 'bg-success'}`}>{count}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Motivos de rechazo */}
      {reasons.length > 0 && (
        <div className="card mb-4">
          <div className="card-header">Motivos de rechazo</div>
          <div className="card-body p-0">
            <table className="table table-hover mb-0">
              <thead className="table-dark">
                <tr>
                  <th>Motivo</th>
                  <th className="text-end">Filas</th>
                </tr>
              </thead>
              <tbody>
                {reasons.map((item, i) => (
                  <tr key={i}>
                    <td><code>{item.motivo}</code></td>
                    <td className="text-end fw-semibold">{item.filas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Fallback JSON */}
      {!validation && (
        <div className="card">
          <div className="card-header">Respuesta de /api/analisis</div>
          <div className="card-body">
            <pre className="log-box">{JSON.stringify(data, null, 2)}</pre>
          </div>
        </div>
      )}
    </div>
  )
}
