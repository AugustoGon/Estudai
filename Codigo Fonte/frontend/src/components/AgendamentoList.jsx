import { useState, useEffect } from 'react';
import agendamentoService from '../services/agendamentoService';

function AgendamentoList({ onEdit, onNovo }) {
  const [agendamentos, setAgendamentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const carregar = async () => {
    try {
      setLoading(true);
      const response = await agendamentoService.listar();
      if (response.status === 'ok') {
        setAgendamentos(response.data);
      } else {
        setError(response.errors?.[0] || 'Erro ao carregar agendamentos.');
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
    if (!window.confirm('Tem certeza que deseja excluir este agendamento?')) {
      return;
    }
    try {
      setDeletingId(id);
      const response = await agendamentoService.excluir(id);
      if (response.status === 'ok') {
        setAgendamentos(prev => prev.filter(a => a.id_agendamento !== id));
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
      PENDENTE: 'bg-warning text-dark',
      CONFIRMADO: 'bg-success',
      CANCELADO: 'bg-danger',
      REALIZADO: 'bg-info',
    };
    const labels = {
      PENDENTE: 'Pendente',
      CONFIRMADO: 'Confirmado',
      CANCELADO: 'Cancelado',
      REALIZADO: 'Realizado',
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
        <p className="mt-2 text-muted">Carregando agendamentos...</p>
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
        <h5 className="mb-0 fw-bold text-primary">Agendamentos Realizados</h5>
        <button className="btn btn-primary btn-sm" onClick={onNovo}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-1" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Novo Agendamento
        </button>
      </div>
      <div className="card-body p-0">
        {agendamentos.length === 0 ? (
          <div className="text-center py-5">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted mb-3" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2"></rect>
              <path d="M16 2v4"></path>
              <path d="M8 2v4"></path>
              <path d="M3 10h18"></path>
              <path d="M10 14h4"></path>
              <path d="M10 18h4"></path>
            </svg>
            <p className="text-muted mb-3">Nenhum agendamento realizado.</p>
            <button className="btn btn-primary" onClick={onNovo}>
              Fazer primeiro agendamento
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th scope="col">Data Agendamento</th>
                  <th scope="col">Estudante</th>
                  <th scope="col">Monitoria</th>
                  <th scope="col">Disciplina</th>
                  <th scope="col">Data/Hora Monitoria</th>
                  <th scope="col">Modalidade</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-end">Ações</th>
                </tr>
              </thead>
              <tbody>
                {agendamentos.map(agendamento => (
                  <tr key={agendamento.id_agendamento}>
                    <td>{formatDateTime(agendamento.data_agendamento)}</td>
                    <td>
                      {agendamento.estudante_nome}
                      <br />
                      <small className="text-muted">{agendamento.estudante_email}</small>
                    </td>
                    <td className="fw-medium">{agendamento.monitoria_titulo}</td>
                    <td>{agendamento.disciplina_nome}</td>
                    <td>{formatDateTime(agendamento.monitoria_data_hora)}</td>
                    <td>{getModalidadeBadge(agendamento.modalidade)}</td>
                    <td>{getStatusBadge(agendamento.status)}</td>
                    <td className="text-end">
                      <div className="btn-group btn-group-sm" role="group">
                        {agendamento.status !== 'CANCELADO' && agendamento.status !== 'REALIZADO' && (
                          <button
                            className="btn btn-outline-primary"
                            onClick={() => onEdit(agendamento)}
                            title="Editar Status"
                            disabled={deletingId === agendamento.id_agendamento}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                          </button>
                        )}
                        <button
                          className="btn btn-outline-danger"
                          onClick={() => handleExcluir(agendamento.id_agendamento)}
                          title="Excluir"
                          disabled={deletingId === agendamento.id_agendamento}
                        >
                          {deletingId === agendamento.id_agendamento ? (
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

export default AgendamentoList;