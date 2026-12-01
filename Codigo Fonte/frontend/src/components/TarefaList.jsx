import { useState, useEffect } from 'react';
import tarefaService from '../services/tarefaService';

function TarefaList({ onEdit, onNovo }) {
  const [tarefas, setTarefas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const carregar = async () => {
    try {
      setLoading(true);
      const response = await tarefaService.listar();
      if (response.status === 'ok') {
        setTarefas(response.data);
      } else {
        setError(response.errors?.[0] || 'Erro ao carregar tarefas.');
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
    if (!window.confirm('Tem certeza que deseja excluir esta tarefa?')) {
      return;
    }
    try {
      setDeletingId(id);
      const response = await tarefaService.excluir(id);
      if (response.status === 'ok') {
        setTarefas(prev => prev.filter(t => t.id_tarefa !== id));
      } else {
        alert(response.message || 'Erro ao excluir.');
      }
    } catch (err) {
      alert('Erro de conexão com o servidor.');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateStr) => {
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
      EM_ANDAMENTO: 'bg-info',
      CONCLUIDA: 'bg-success',
      CANCELADA: 'bg-secondary',
    };
    const labels = {
      PENDENTE: 'Pendente',
      EM_ANDAMENTO: 'Em Andamento',
      CONCLUIDA: 'Concluída',
      CANCELADA: 'Cancelada',
    };
    return (
      <span className={`badge ${badges[status] || 'bg-secondary'}`}>
        {labels[status] || status}
      </span>
    );
  };

  const getTipoLabel = (tipo) => {
    const labels = {
      TRABALHO: 'Trabalho',
      PROVA: 'Prova',
      LISTA_EXERCICIOS: 'Lista Exercícios',
      PROJETO: 'Projeto',
      LEITURA: 'Leitura',
      OUTRO: 'Outro',
    };
    return labels[tipo] || tipo;
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Carregando...</span>
        </div>
        <p className="mt-2 text-muted">Carregando tarefas...</p>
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
        <h5 className="mb-0 fw-bold text-primary">Tarefas Cadastradas</h5>
        <button className="btn btn-primary btn-sm" onClick={onNovo}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-1" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Nova Tarefa
        </button>
      </div>
      <div className="card-body p-0">
        {tarefas.length === 0 ? (
          <div className="text-center py-5">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted mb-3" aria-hidden="true">
              <path d="M9 11l3 3L22 4"></path>
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
            </svg>
            <p className="text-muted mb-3">Nenhuma tarefa cadastrada.</p>
            <button className="btn btn-primary" onClick={onNovo}>
              Cadastrar primeira tarefa
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th scope="col">Título</th>
                  <th scope="col">Tipo</th>
                  <th scope="col">Prazo</th>
                  <th scope="col">Status</th>
                  <th scope="col">Estudante</th>
                  <th scope="col">Disciplina</th>
                  <th scope="col" className="text-end">Ações</th>
                </tr>
              </thead>
              <tbody>
                {tarefas.map(tarefa => (
                  <tr key={tarefa.id_tarefa}>
                    <td className="fw-medium" style={{ maxWidth: '250px' }}>
                      {tarefa.titulo}
                    </td>
                    <td>
                      <span className="badge bg-secondary">{getTipoLabel(tarefa.tipo)}</span>
                    </td>
                    <td>{formatDate(tarefa.prazo)}</td>
                    <td>{getStatusBadge(tarefa.status)}</td>
                    <td>{tarefa.estudante_nome}</td>
                    <td>{tarefa.disciplina_nome} <small className="text-muted">({tarefa.disciplina_curso})</small></td>
                    <td className="text-end">
                      <div className="btn-group btn-group-sm" role="group">
                        <button
                          className="btn btn-outline-primary"
                          onClick={() => onEdit(tarefa)}
                          title="Editar"
                          disabled={deletingId === tarefa.id_tarefa}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                        </button>
                        <button
                          className="btn btn-outline-danger"
                          onClick={() => handleExcluir(tarefa.id_tarefa)}
                          title="Excluir"
                          disabled={deletingId === tarefa.id_tarefa}
                        >
                          {deletingId === tarefa.id_tarefa ? (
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

export default TarefaList;