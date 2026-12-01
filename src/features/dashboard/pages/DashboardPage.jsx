import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts'
import { useDashboardData } from '../hooks/useDashboardData'

const COLORS_BAR = ['#0d6efd', '#198754', '#ffc107', '#dc3545', '#6f42c1']
const NIVEL_COLORS = { LIMA_METROPOLITANA: '#0d6efd', LIMA_PROVINCIAS: '#198754', OTRA_REGION: '#ffc107' }
const NIVEL_LABELS = { LIMA_METROPOLITANA: 'Lima Metropolitana', LIMA_PROVINCIAS: 'Lima Provincias', OTRA_REGION: 'Otra Región' }

export default function DashboardPage() {
  const { data, loading, error } = useDashboardData()

  if (loading) return <div className="text-center py-5"><div className="spinner-border" role="status" /><p className="mt-2 text-muted">Consultando Oracle…</p></div>
  if (error) return <div className="alert alert-danger">{error}</div>
  if (!data) return null

  const { resumen, gold } = data
  const rows = Array.isArray(gold) ? gold : (gold?.value ?? [])

  if (rows.length === 0) {
    return <div className="alert alert-info">Oracle todavía no tiene datos. Lance «Transformación» y luego «Carga a Oracle» desde Jobs.</div>
  }

  const normalize = (r) => ({
    dimension:          r.dimension ?? r.DIMENSION ?? '',
    n_registros:        Number(r.n_registros ?? r.N_REGISTROS ?? 0),
    promedio_ponderado: Number(r.promedio_ponderado ?? r.PROMEDIO_PONDERADO ?? 0),
    porcentaje:         Number(r.porcentaje ?? r.PORCENTAJE ?? 0),
  })

  const normalized = rows.map(normalize)
  const totalColegios = resumen?.registros ?? normalized.reduce((s, r) => s + r.n_registros, 0)
  const distritos = resumen?.dimensiones ?? normalized.length
  const pctPublico = totalColegios > 0
    ? (normalized.reduce((s, r) => s + r.porcentaje * r.n_registros, 0) / (totalColegios * 100)).toFixed(1)
    : '—'

  const sorted = [...normalized].sort((a, b) => b.n_registros - a.n_registros)
  const top5 = sorted.slice(0, 5)

  const nivelData = resumen?.por_nivel
    ? Object.entries(resumen.por_nivel).map(([key, value]) => ({
        name: NIVEL_LABELS[key] ?? key,
        value: Number(value),
        color: NIVEL_COLORS[key] ?? '#6c757d',
      }))
    : []

  return (
    <div>
      <h4 className="mb-4">Dashboard — Colegios de procedencia</h4>

      {/* KPIs */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total colegios (Silver)', value: totalColegios },
          { label: 'Distritos en Gold', value: distritos },
          { label: '% Colegios públicos', value: `${pctPublico} %` },
          { label: 'Rechazados', value: resumen?.rejected ?? 0 },
        ].map(({ label, value }) => (
          <div className="col-6 col-md-3" key={label}>
            <div className="kpi-card">
              <div className="kpi-label">{label}</div>
              <div className="kpi-value">{value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Top 5 + Distribución por nivel */}
      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">Top 5 distritos</div>
            <div className="card-body">
              {top5.map((r, i) => (
                <div key={r.dimension} className="mb-3">
                  <div className="d-flex justify-content-between">
                    <span><strong>{i + 1}.</strong> {r.dimension}</span>
                    <span>{r.n_registros} colegios</span>
                  </div>
                  <div className="progress-bar-custom">
                    <div
                      className="fill"
                      style={{
                        width: `${(r.n_registros / top5[0].n_registros) * 100}%`,
                        backgroundColor: COLORS_BAR[i],
                      }}
                    />
                  </div>
                  <small className="text-muted">{r.porcentaje.toFixed(0)} % públicos</small>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-md-6">
          {nivelData.length > 0 && (
            <div className="card h-100">
              <div className="card-header">Distribución por nivel geográfico</div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={nivelData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                      dataKey="value" label={({ percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                      {nivelData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => [v, 'Colegios']} />
                    <Legend formatter={(v) => <span style={{ fontSize: 12 }}>{v}</span>} iconType="circle" iconSize={8} />
                  </PieChart>
                </ResponsiveContainer>
                <table className="table table-sm mt-2">
                  <tbody>
                    {nivelData.map((item) => (
                      <tr key={item.name}>
                        <td><span className="me-2" style={{ color: item.color }}>●</span>{item.name}</td>
                        <td className="text-end fw-semibold">{item.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Gráfico de barras */}
      <div className="card mb-4">
        <div className="card-header">Colegios por distrito <small className="text-muted">(azul = mayoría pública)</small></div>
        <div className="card-body">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sorted} margin={{ top: 4, right: 8, left: -10, bottom: 60 }}>
              <XAxis dataKey="dimension" tick={{ fontSize: 11 }} angle={-40} textAnchor="end" interval={0} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip formatter={(v) => [v, 'Colegios']} />
              <Bar dataKey="n_registros" radius={[3, 3, 0, 0]}>
                {sorted.map((entry) => (
                  <Cell key={entry.dimension} fill={entry.porcentaje >= 50 ? '#0d6efd' : '#adb5bd'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tabla completa */}
      <div className="card mb-4">
        <div className="card-header">Tabla Gold — GOLD_COLEGIOS_POR_DISTRITO</div>
        <div className="card-body p-0">
          <table className="table table-hover table-striped mb-0">
            <thead className="table-dark">
              <tr>
                <th>Distrito</th>
                <th className="text-end">Colegios</th>
                <th className="text-end">Prom. ponderado</th>
                <th className="text-end">% Públicos</th>
              </tr>
            </thead>
            <tbody>
              {normalized.map((r) => (
                <tr key={r.dimension}>
                  <td>{r.dimension}</td>
                  <td className="text-end">{r.n_registros}</td>
                  <td className="text-end">{r.promedio_ponderado.toFixed(2)}</td>
                  <td className="text-end">
                    <span className={r.porcentaje >= 50 ? 'badge-publico' : 'badge-privado'}>
                      {r.porcentaje.toFixed(2)} %
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resumen transformación */}
      {resumen && (
        <div className="card">
          <div className="card-header">Última transformación</div>
          <div className="card-body">
            <div className="row g-3">
              {[
                ['Recibidas (Bronze)', resumen.received ?? resumen.registros],
                ['Válidas (Silver)', resumen.accepted ?? resumen.registros],
                ['Rechazadas', resumen.rejected ?? 0],
                ['Distritos Gold', resumen.goldRows ?? resumen.dimensiones],
              ].map(([label, value]) => (
                <div className="col-6 col-md-3" key={label}>
                  <div className="bg-light rounded p-3 text-center">
                    <div className="text-muted small">{label}</div>
                    <div className="fs-4 fw-semibold">{value ?? '—'}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
