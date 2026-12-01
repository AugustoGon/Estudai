import { useState, useEffect } from 'react';
import disciplinaService from '../services/disciplinaService';

function DisciplinaList({ onEdit, onNovo }) {
  const [disciplinas, setDisciplinas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const carregar = async () => {
    try {
      setLoading(true);
      const response = await disciplinaService.listar();
      if (response.status === 'ok') {
        setDisciplinas(response.data);
      } else {
        setError(response.errors?.[0] || 'Erro ao carregar disciplinas.');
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
    if (!window.confirm('Tem certeza que deseja excluir esta disciplina?')) {
      return;
    }
    try {
      setDeletingId(id);
      const response = await disciplinaService.excluir(id);
      if (response.status === 'ok') {
        setDisciplinas(prev => prev.filter(d => d.id_disciplina !== id));
      } else {
        alert(response.message || 'Erro ao excluir.');
      }
    } catch (err) {
      alert('Erro de conexão com o servidor.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Carregando...</span>
        </div>
        <p className="mt-2 text-muted">Carregando disciplinas...</p>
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
        <h5 className="mb-0 fw-bold text-primary">Disciplinas Cadastradas</h5>
        <button className="btn btn-primary btn-sm" onClick={onNovo}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-1" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Nova Disciplina
        </button>
      </div>
      <div className="card-body p-0">
        {disciplinas.length === 0 ? (
          <div className="text-center py-5">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted mb-3" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2"></rect>
              <path d="M3 9h18"></path>
              <path d="M9 4v16"></path>
            </svg>
            <p className="text-muted mb-3">Nenhuma disciplina cadastrada.</p>
            <button className="btn btn-primary" onClick={onNovo}>
              Cadastrar primeira disciplina
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th scope="col">Nome</th>
                  <th scope="col">Curso</th>
                  <th scope="col">Descrição</th>
                  <th scope="col" className="text-end">Ações</th>
                </tr>
              </thead>
              <tbody>
                {disciplinas.map(disciplina => (
                  <tr key={disciplina.id_disciplina}>
                    <td className="fw-medium">{disciplina.nome}</td>
                    <td>{disciplina.curso}</td>
                    <td className="text-muted" style={{ maxWidth: '300px' }}>
                      {disciplina.descricao || '<span className="text-muted fst-italic">Sem descrição</span>'}
                    </td>
                    <td className="text-end">
                      <div className="btn-group btn-group-sm" role="group">
                        <button
                          className="btn btn-outline-primary"
                          onClick={() => onEdit(disciplina)}
                          title="Editar"
                          disabled={deletingId === disciplina.id_disciplina}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                        </button>
                        <button
                          className="btn btn-outline-danger"
                          onClick={() => handleExcluir(disciplina.id_disciplina)}
                          title="Excluir"
                          disabled={deletingId === disciplina.id_disciplina}
                        >
                          {deletingId === disciplina.id_disciplina ? (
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

export default DisciplinaList;