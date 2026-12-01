import { useState } from 'react'
import { jobsApi } from '../api/jobsApi'

const JOBS = [
  {
    key: 'transformacion',
    label: 'Transformación',
    description: 'Lee el CSV con errores, aplica reglas de calidad y genera Silver + Gold.',
    badge: 'Bronze → Silver → Gold',
    color: 'primary',
    action: () => jobsApi.transformacion('con-errores', 0.10),
  },
  {
    key: 'carga',
    label: 'Carga a Oracle',
    description: 'Carga los archivos Silver y Gold al esquema Oracle del proyecto.',
    badge: 'Silver + Gold → Oracle',
    color: 'success',
    action: () => jobsApi.cargaOracle(),
  },
  {
    key: 'lectura',
    label: 'Lectura desde Oracle',
    description: 'Lee las tablas Oracle con Spark y verifica los conteos.',
    badge: 'Oracle → Parquet + CSV',
    color: 'info',
    action: () => jobsApi.lecturaOracle(),
  },
  {
    key: 'pipeline',
    label: 'Pipeline completo',
    description: 'Ejecuta en orden: Transformación → Carga → Lectura.',
    badge: 'Todo en un paso',
    color: 'warning',
    action: () => jobsApi.pipeline(),
  },
]

export default function JobsPage() {
  const [states, setStates] = useState({})

  async function launch(job) {
    setStates((prev) => ({ ...prev, [job.key]: { loading: true, error: '', result: null } }))
    try {
      const result = await job.action()
      setStates((prev) => ({ ...prev, [job.key]: { loading: false, error: '', result } }))
    } catch (err) {
      setStates((prev) => ({ ...prev, [job.key]: { loading: false, error: err.message, result: null } }))
    }
  }

  return (
    <div>
      <h4 className="mb-1">Jobs de Spark</h4>
      <p className="text-muted mb-4">Lanza cada proceso desde aquí. El backend lo ejecuta como subproceso.</p>

      {/* Flujo */}
      <div className="card mb-4">
        <div className="card-header">Flujo del pipeline</div>
        <div className="card-body">
          <div className="d-flex flex-wrap align-items-center gap-2">
            {['CSV con errores', 'Transformación', 'Carga a Oracle', 'Oracle (3 tablas)', 'Dashboard'].map((step, i, arr) => (
              <span key={step} className="d-flex align-items-center gap-2">
                <span className="badge bg-secondary fs-6 fw-normal px-3 py-2">{step}</span>
                {i < arr.length - 1 && <span className="text-muted">→</span>}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Tarjetas de jobs */}
      <div className="row g-3">
        {JOBS.map((job) => {
          const state = states[job.key] ?? {}
          return (
            <div className="col-md-6" key={job.key}>
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title">
                    {job.label}
                    <span className={`badge bg-${job.color} ms-2 fw-normal`} style={{ fontSize: '0.7rem' }}>
                      {job.badge}
                    </span>
                  </h5>
                  <p className="card-text text-muted small">{job.description}</p>

                  {state.error && (
                    <div className="alert alert-danger py-2 small">{state.error}</div>
                  )}

                  {state.result && (
                    <div className="bg-light rounded p-2 mb-2" style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                      {state.result.published !== undefined && (
                        <div className={state.result.published ? 'text-success' : 'text-warning'}>
                          {state.result.published ? '✓ Publicado' : '⚠ Bloqueado'}
                        </div>
                      )}
                      {state.result.verificacion && (
                        <div className={state.result.verificacion === 'OK' ? 'text-success' : 'text-danger'}>
                          verificacion: {state.result.verificacion}
                        </div>
                      )}
                      {state.result.rowsByTable && Object.entries(state.result.rowsByTable).map(([t, n]) => (
                        <div key={t}>{t}: <strong>{n}</strong> filas</div>
                      ))}
                      {state.result.received !== undefined && (
                        <>
                          <div>recibidas: {state.result.received}</div>
                          <div>aceptadas: {state.result.accepted}</div>
                          <div>rechazadas: {state.result.rejected}</div>
                        </>
                      )}
                      {state.result.durationMs && (
                        <div className="text-muted">{(state.result.durationMs / 1000).toFixed(1)} s</div>
                      )}
                    </div>
                  )}
                </div>
                <div className="card-footer text-end">
                  <button
                    className={`btn btn-${job.color} btn-sm`}
                    onClick={() => launch(job)}
                    disabled={state.loading}
                  >
                    {state.loading
                      ? <><span className="spinner-border spinner-border-sm me-1" />Ejecutando…</>
                      : `▶ Lanzar ${job.label}`}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
