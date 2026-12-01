import { useAsync } from '../../../shared/hooks/useAsync'
import { executionsApi } from '../api/executionsApi'

export default function ExecutionsPage() {
  const { data, loading, error, reload } = useAsync(() => executionsApi.summary())

  if (loading) return <div className="text-center py-5"><div className="spinner-border" role="status" /></div>
  if (error) return <div className="alert alert-danger">{error}</div>

  if (!data) return (
    <div className="alert alert-info">
      Todavía no hay ejecuciones. Lance «Transformación» desde la página Jobs.
    </div>
  )

  const published = data?.published
  const rows = [
    ['Filas recibidas (Bronze)', data?.received],
    ['Filas válidas (Silver)', data?.accepted],
    ['Filas rechazadas', data?.rejected],
    ['Filas Gold', data?.goldRows],
  ]

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0">Última ejecución</h4>
        <button className="btn btn-outline-secondary btn-sm" onClick={reload}>↺ Actualizar</button>
      </div>

      {published === true && <div className="alert alert-success">✓ Último lote publicado correctamente.</div>}
      {published === false && <div className="alert alert-warning">⚠ Último lote bloqueado: el rechazo superó el umbral.</div>}

      {/* Conteos */}
      <div className="card mb-4">
        <div className="card-header">Resultado — Bronze → Silver → Gold · dataset con-errores</div>
        <div className="card-body">
          <div className="row g-3">
            {rows.map(([label, value]) => (
              <div className="col-6 col-md-3" key={label}>
                <div className="bg-light rounded p-3 text-center">
                  <div className="text-muted small">{label}</div>
                  <div className="fs-3 fw-semibold">{value ?? '—'}</div>
                </div>
              </div>
            ))}
          </div>

          {data?.rejectedRatio !== undefined && (
            <div className="mt-3 d-flex flex-wrap gap-4 border-top pt-3">
              <span className="text-muted small">
                Ratio de rechazo: <strong>{((data.rejectedRatio ?? 0) * 100).toFixed(2)} %</strong>
              </span>
              <span className="text-muted small">
                Umbral máximo: <strong>{((data.maxRejectedRatio ?? 0) * 100).toFixed(0)} %</strong>
              </span>
              {data.durationMs && (
                <span className="text-muted small">
                  Duración: <strong>{(data.durationMs / 1000).toFixed(1)} s</strong>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Tablas Oracle */}
      {data?.rowsByTable && (
        <div className="card mb-4">
          <div className="card-header">Tablas en Oracle</div>
          <div className="card-body p-0">
            <table className="table table-hover mb-0">
              <thead className="table-dark">
                <tr>
                  <th>Tabla</th>
                  <th className="text-end">Filas</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(data.rowsByTable).map(([table, count]) => (
                  <tr key={table}>
                    <td><code>{table}</code></td>
                    <td className="text-end fw-semibold">{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Verificación */}
      {data?.verificacion && (
        <div className={`alert ${data.verificacion === 'OK' ? 'alert-success' : 'alert-danger'}`}>
          Verificación Oracle: <strong>{data.verificacion}</strong>
        </div>
      )}
    </div>
  )
}
