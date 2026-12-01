import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import React from 'react';

function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();

  const handleLogout = () => {
    logout();
  };

  // Verifica se o usuário é MONITOR
  const isMonitor = user?.perfil === 'MONITOR';

  // Build navigation items
  const navItems = isAuthenticated ? [
    { to: '/', label: 'Início' },
    ...(isMonitor ? [{ to: '/estudantes', label: 'Estudantes' }] : []),
    { to: '/disciplinas', label: 'Disciplinas' },
    { to: '/tarefas', label: 'Tarefas' },
    { to: '/monitorias', label: 'Monitorias' },
    { to: '/agendamentos', label: 'Agendamentos' },
  ] : [
    { to: '/', label: 'Início' },
  ];

  return (
    <header className="header bg-white border-bottom shadow-sm">
      <nav className="navbar navbar-expand-lg container" aria-label="Navegação principal">
        <Link className="navbar-brand fw-bold text-primary d-flex align-items-center gap-2" to="/">
          <span className="brand-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect x="3" y="7" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="2"/>
              <path d="M3 11h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <path d="M9 7V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <path d="M15 7V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </span>
          Estudaí
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Alternar navegação"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto gap-1">
            {navItems.map((item) => (
              <li key={item.to} className="nav-item">
                <Link className="nav-link fw-medium" to={item.to}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <ul className="navbar-nav ms-auto gap-2">
            {isAuthenticated ? (
              <React.Fragment>
                <li className="nav-item dropdown">
                  <button
                    className="nav-link dropdown-toggle fw-medium d-flex align-items-center gap-2"
                    id="userDropdown"
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                    type="button"
                  >
                    <div className="d-none d-md-block text-end me-2">
                      <div className="fw-medium small">{user?.nome}</div>
                      <div className="text-muted small">{user?.email}</div>
                      {user?.perfil && (
                        <span className={`badge ${user.perfil === 'MONITOR' ? 'bg-warning text-dark' : 'bg-info'}`}>
                          {user.perfil}
                        </span>
                      )}
                    </div>
                    <div className="avatar-circle bg-primary text-white d-flex align-items-center justify-content-center" style={{ width: '36px', height: '36px', borderRadius: '50%' }}>
                      {user?.nome?.[0]?.toUpperCase()}
                    </div>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0" aria-labelledby="userDropdown">
                    <li>
                      <h6 className="dropdown-header">
                        <span className="fw-medium">{user?.nome}</span>
                        <br />
                        <small className="text-muted">{user?.email}</small>
                      </h6>
                    </li>
                    {isMonitor && (
                      <React.Fragment>
                        <li><hr className="dropdown-divider" /></li>
                        <li>
                          <Link className="dropdown-item" to="/monitor/solicitacoes">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-2" aria-hidden="true">
                              <path d="M9 12l2 2 4-4"></path>
                              <path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9"></path>
                            </svg>
                            Gerenciar Solicitações de Monitor
                          </Link>
                        </li>
                      </React.Fragment>
                    )}
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                      <button
                        className="dropdown-item text-danger"
                        onClick={handleLogout}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-2" aria-hidden="true">
                          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                          <polyline points="16 17 21 12 16 7"></polyline>
                          <line x1="21" y1="12" x2="9" y2="12"></line>
                        </svg>
                        Sair
                      </button>
                    </li>
                  </ul>
                </li>
              </React.Fragment>
            ) : (
              <React.Fragment>
                <li className="nav-item">
                  <Link className="btn btn-outline-primary" to="/login">
                    Entrar
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-primary" to="/register">
                    Cadastrar
                  </Link>
                </li>
              </React.Fragment>
            )}
          </ul>
        </div>
      </nav>
    </header>
  );
}

export default Header;