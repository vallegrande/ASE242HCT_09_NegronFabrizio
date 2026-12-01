import { Navigate, Route, Routes, NavLink } from 'react-router'
import DashboardPage from '../features/dashboard/pages/DashboardPage'
import JobsPage from '../features/jobs/pages/JobsPage'
import ExecutionsPage from '../features/executions/pages/ExecutionsPage'
import QualityPage from '../features/quality/pages/QualityPage'

export default function App() {
  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
        <div className="container">
          <span className="navbar-brand">
            Fabrizio Hackaton <span className="d-block">Spark + Oracle</span>
          </span>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navMenu"
          >
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="navMenu">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <NavLink className={({ isActive }) => 'nav-link' + (isActive ? ' active fw-semibold' : '')} to="/dashboard">
                  Dashboard
                </NavLink>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <div className="container pb-5">
        <Routes>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/ejecuciones" element={<ExecutionsPage />} />
          <Route path="/calidad" element={<QualityPage />} />
          <Route path="*" element={<div className="alert alert-warning">Página no encontrada.</div>} />
        </Routes>
      </div>
    </>
  )
}
