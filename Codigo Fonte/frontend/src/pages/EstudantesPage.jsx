import { useState } from 'react';
import EstudanteForm from '../components/EstudanteForm';
import EstudanteList from '../components/EstudanteList';
import estudanteService from '../services/estudanteService';

function EstudantesPage() {
  const [modo, setModo] = useState('listar');
  const [estudanteEditando, setEstudanteEditando] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleNovo = () => {
    setEstudanteEditando(null);
    setModo('form');
  };

  const handleEditar = (estudante) => {
    setEstudanteEditando(estudante);
    setModo('form');
  };

  const handleCancelar = () => {
    setModo('listar');
    setEstudanteEditando(null);
  };

  const handleSubmit = async (dados) => {
    try {
      setLoading(true);
      let response;
      if (modo === 'form' && estudanteEditando) {
        response = await estudanteService.atualizar(estudanteEditando.id_estudante, dados);
      } else {
        response = await estudanteService.criar(dados);
      }
      if (response.status === 'ok') {
        showToast(estudanteEditando ? 'Estudante atualizado com sucesso!' : 'Estudante cadastrado com sucesso!');
        handleCancelar();
      } else {
        showToast(response.errors?.[0] || response.message || 'Erro ao salvar.', 'danger');
      }
    } catch (err) {
      showToast('Erro de conexão com o servidor.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold text-primary mb-1">Estudantes</h2>
          <p className="text-muted mb-0">Gerencie os estudantes da plataforma</p>
        </div>
        {modo === 'form' && (
          <button className="btn btn-outline-primary" onClick={handleCancelar}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-1" aria-hidden="true">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            Voltar à lista
          </button>
        )}
      </div>

      {toast && (
        <div className={`alert alert-${toast.type} alert-dismissible fade show mb-4`} role="alert">
          {toast.message}
          <button type="button" className="btn-close" onClick={() => setToast(null)} aria-label="Fechar"></button>
        </div>
      )}

      {modo === 'form' ? (
        <div className="card shadow-sm">
          <div className="card-header bg-white">
            <h5 className="mb-0 fw-bold text-primary">
              {estudanteEditando ? 'Editar Estudante' : 'Novo Estudante'}
            </h5>
          </div>
          <div className="card-body">
            <EstudanteForm
              estudante={estudanteEditando}
              onSubmit={handleSubmit}
              onCancel={handleCancelar}
              loading={loading}
            />
          </div>
        </div>
      ) : (
        <EstudanteList onEdit={handleEditar} onNovo={handleNovo} />
      )}
    </div>
  );
}

export default EstudantesPage;