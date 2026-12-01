import { Route, Routes, Navigate, Outlet } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import PublicRoute from '../components/PublicRoute';
import HomePage from '../pages/HomePage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import EstudantesPage from '../pages/EstudantesPage';
import DisciplinasPage from '../pages/DisciplinasPage';
import TarefasPage from '../pages/TarefasPage';
import MonitoriasPage from '../pages/MonitoriasPage';
import AgendamentosPage from '../pages/AgendamentosPage';
import MonitorRequestsPage from '../pages/MonitorRequestsPage';

function CatchAll() {
  console.log('[AppRoutes] Catch-all route triggered, redirecting to /');
  return <Navigate to="/" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      
      {/* Rotas públicas (login/register) - redireciona se já autenticado */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <RegisterPage />
          </PublicRoute>
        }
      />

      {/* Rotas protegidas — padrão Outlet */}
      <Route element={<ProtectedRoute />}>
        <Route path="/estudantes" element={<EstudantesPage />} />
        <Route path="/disciplinas" element={<DisciplinasPage />} />
        <Route path="/tarefas" element={<TarefasPage />} />
        <Route path="/monitorias" element={<MonitoriasPage />} />
        <Route path="/agendamentos" element={<AgendamentosPage />} />
        <Route path="/monitor/solicitacoes" element={<MonitorRequestsPage />} />
      </Route>

      {/* Redirecionar rotas desconhecidas para home */}
      <Route path="*" element={<CatchAll />} />
    </Routes>
  );
}

export default AppRoutes;