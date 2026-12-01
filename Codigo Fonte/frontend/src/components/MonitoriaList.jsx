import { useState, useEffect } from 'react';
import monitoriaService from '../services/monitoriaService';

function MonitoriaList({ onEdit, onNovo }) {
  const [monitorias, setMonitorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const carregar = async () => {
    try {
      setLoading(true);
      const response = await monitoriaService.listar();
      if (response.status === 'ok') {
        setMonitorias(response.data);
      } else {
        setError(response.errors?.[0] || 'Erro ao carregar monitorias.');
      }
    } catch (err) {
      setError('Erro de conexão com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const handleExcluir = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir esta monitoria?')) {
      return;
    }
    try {
      setDeletingId(id);
      const response = await monitoriaService.excluir(id);
      if (response.status === 'ok') {
        setMonitorias(prev => prev.filter(m => m.id_monitoria !== id));
      } else {
        alert(response.message || 'Erro ao excluir.');
      }
    } catch (err) {
      alert('Erro de conexão com o servidor.');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status) => {
    const badges = {
      DISPONIVEL: 'bg-success',
      INDISPONIVEL: 'bg-warning text-dark',
      CANCELADA: 'bg-danger',
      FINALIZADA: 'bg-secondary',
    };
    const labels = {
      DISPONIVEL: 'Disponível',
      INDISPONIVEL: 'Indisponível',
      CANCELADA: 'Cancelada',
      FINALIZADA: 'Finalizada',
    };
    return (
      <span className={`badge ${badges[status] || 'bg-secondary'}`}>
        {labels[status] || status}
      </span>
    );
  };

  const getModalidadeBadge = (modalidade) => {
    const badges = {
      PRESENCIAL: 'bg-primary',
      ONLINE: 'bg-info',
      HIBRIDA: 'bg-purple',
    };
    return (
      <span className={`badge ${badges[modalidade] || 'bg-secondary'}`}>
        {modalidade}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Carregando...</span>
        </div>
        <p className="mt-2 text-muted">Carregando monitorias...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
        <button className="btn btn-sm btn-outline-danger ms-2" onClick={carregar}>
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="card shadow-sm">
      <div className="card-header bg-white d-flex justify-content-between align-items-center">
        <h5 className="mb-0 fw-bold text-primary">Monitorias Cadastradas</h5>
        <button className="btn btn-primary btn-sm" onClick={onNovo}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-1" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Nova Monitoria
        </button>
      </div>
      <div className="card-body p-0">
        {monitorias.length === 0 ? (
          <div className="text-center py-5">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted mb-3" aria-hidden="true">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
            <p className="text-muted mb-3">Nenhuma monitoria cadastrada.</p>
            <button className="btn btn-primary" onClick={onNovo}>
              Cadastrar primeira monitoria
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th scope="col">Título</th>
                  <th scope="col">Disciplina</th>
                  <th scope="col">Data/Hora</th>
                  <th scope="col">Modalidade</th>
                  <th scope="col">Vagas</th>
                  <th scope="col">Status</th>
                  <th scope="col">Monitor</th>
                  <th scope="col" className="text-end">Ações</th>
                </tr>
              </thead>
              <tbody>
                {monitorias.map(monitoria => (
                  <tr key={monitoria.id_monitoria}>
                    <td className="fw-medium" style={{ maxWidth: '250px' }}>
                      {monitoria.titulo}
                    </td>
                    <td>
                      {monitoria.disciplina_nome}
                      <br />
                      <small className="text-muted">{monitoria.disciplina_curso}</small>
                    </td>
                    <td>{formatDateTime(monitoria.data_hora)}</td>
                    <td>{getModalidadeBadge(monitoria.modalidade)}</td>
                    <td>
                      <span className="badge bg-secondary">{monitoria.vagas}</span>
                    </td>
                    <td>{getStatusBadge(monitoria.status)}</td>
                    <td>{monitoria.estudante_nome} <small className="text-muted">({monitoria.estudante_email})</small></td>
                    <td className="text-end">
                      <div className="btn-group btn-group-sm" role="group">
                        <button
                          className="btn btn-outline-primary"
                          onClick={() => onEdit(monitoria)}
                          title="Editar"
                          disabled={deletingId === monitoria.id_monitoria}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                        </button>
                        <button
                          className="btn btn-outline-danger"
                          onClick={() => handleExcluir(monitoria.id_monitoria)}
                          title="Excluir"
                          disabled={deletingId === monitoria.id_monitoria}
                        >
                          {deletingId === monitoria.id_monitoria ? (
                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                          ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <polyline points="3 6 5 6 21 6"></polyline>
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default MonitoriaList;