import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

function MonitorRequestsPage() {
  const { user, isAuthenticated } = useAuth();
  const [solicitacoes, setSolicitacoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    carregarSolicitacoes();
  }, []);

  const carregarSolicitacoes = async () => {
    try {
      setLoading(true);
      const response = await monitorRequestService.listarSolicitacoes();
      if (response.status === 'ok') {
        setSolicitacoes(response.data);
      } else {
        setError(response.message || 'Erro ao carregar solicitações');
      }
    } catch (err) {
      console.error('Erro ao carregar solicitações:', err);
      setError('Erro ao carregar solicitações');
    } finally {
      setLoading(false);
    }
  };

  const aprovar = async (id) => {
    if (!window.confirm('Tem certeza que deseja aprovar esta solicitação? O usuário se tornará um Monitor.')) {
      return;
    }
    try {
      setActionLoading({ id, action: 'approve' });
      const response = await monitorRequestService.aprovar(id);
      if (response.status === 'ok') {
        setSolicitacoes(prev => prev.filter(s => s.id_estudante !== id));
        alert('Solicitação aprovada com sucesso! O usuário agora é MONITOR.');
      } else {
        alert(response.message || 'Erro ao aprovar');
      }
    } catch (err) {
      console.error('Erro ao aprovar:', err);
      alert('Erro ao aprovar solicitação');
    } finally {
      setActionLoading(null);
    }
  };

  const recusar = async (id) => {
    if (!window.confirm('Tem certeza que deseja recusar esta solicitação?')) {
      return;
    }
    try {
      setActionLoading({ id, action: 'reject' });
      const response = await monitorRequestService.recusar(id);
      if (response.status === 'ok') {
        setSolicitacoes(prev => prev.filter(s => s.id_estudante !== id));
        alert('Solicitação recusada.');
      } else {
        alert(response.message || 'Erro ao recusar');
      }
    } catch (err) {
      console.error('Erro ao recusar:', err);
      alert('Erro ao recusar solicitação');
    } finally {
      setActionLoading(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container py-5 text-center">
        <div className="alert alert-warning">
          Você precisa estar logado como Monitor para acessar esta página.
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold text-primary mb-1">Gerenciar Solicitações de Monitor</h2>
          <p className="text-muted mb-0">Aprove ou recuse solicitações de perfil Monitor</p>
        </div>
        <Link to="/monitorias" className="btn btn-outline-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-1" aria-hidden="true">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Voltar às Monitorias
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError(null)} aria-label="Fechar"></button>
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Carregando...</span>
          </div>
          <p className="mt-2 text-muted">Carregando solicitações...</p>
        </div>
      ) : solicitacoes.length === 0 ? (
        <div className="text-center py-5">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted mb-3" aria-hidden="true">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
          <h4 className="text-muted mb-2">Nenhuma solicitação pendente</h4>
          <p className="text-muted">Quando houver solicitações, elas aparecerão aqui.</p>
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="card-header bg-white">
            <h5 className="mb-0 fw-bold text-primary">Solicitações Pendentes ({solicitacoes.length})</h5>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Estudante</th>
                    <th>Email</th>
                    <th>Curso</th>
                    <th>Semestre</th>
                    <th>Data da Solicitação</th>
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {solicitacoes.map(solicitacao => (
                    <tr key={solicitacao.id_estudante}>
                      <td className="fw-medium">{solicitacao.nome}</td>
                      <td>{solicitacao.email}</td>
                      <td>{solicitacao.curso}</td>
                      <td>
                        <span className="badge bg-secondary">{solicitacao.semestre}º</span>
                      </td>
                      <td>{new Date(solicitacao.data_cadastro).toLocaleDateString('pt-BR')}</td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm" role="group">
                          <button
                            type="button"
                            className="btn btn-success"
                            onClick={() => aprovar(solicitacao.id_estudante)}
                            disabled={actionLoading?.id === solicitacao.id_estudante}
                          >
                            {actionLoading?.id === solicitacao.id_estudante && actionLoading.action === 'approve' ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                Aprovando...
                              </>
                            ) : (
                              <>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                  <path d="M20 6L9 17l-5-5"></path>
                                </svg>
                                {' '}Aprovar
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => recusar(solicitacao.id_estudante)}
                            disabled={actionLoading?.id === solicitacao.id_estudante}
                          >
                            {actionLoading?.id === solicitacao.id_estudante && actionLoading.action === 'reject' ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                Recusando...
                              </>
                            ) : (
                              <>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                  <line x1="18" y1="6" x2="6" y2="18"></line>
                                  <line x1="6" y1="6" x2="18" y2="18"></line>
                                </svg>
                                {' '}Recusar
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Serviço para requisições de monitor
const monitorRequestService = {
  async listarSolicitacoes() {
    const response = await fetch('/api/monitor/solicitacoes', {
      headers: {
        'Authorization': `Bearer ${sessionStorage.getItem('estudai_token')}`,
        'Content-Type': 'application/json',
      },
    });
    return response.json();
  },

  async aprovar(id) {
    const response = await fetch(`/api/monitor/solicitacoes/${id}/aprovar`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${sessionStorage.getItem('estudai_token')}`,
        'Content-Type': 'application/json',
      },
    });
    return response.json();
  },

  async recusar(id) {
    const response = await fetch(`/api/monitor/solicitacoes/${id}/recusar`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${sessionStorage.getItem('estudai_token')}`,
        'Content-Type': 'application/json',
      },
    });
    return response.json();
  },
};

export default MonitorRequestsPage;