import { useState } from 'react';
import AgendamentoForm from '../components/AgendamentoForm';
import AgendamentoList from '../components/AgendamentoList';
import agendamentoService from '../services/agendamentoService';

function AgendamentosPage() {
  const [modo, setModo] = useState('listar');
  const [agendamentoEditando, setAgendamentoEditando] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleNovo = () => {
    setAgendamentoEditando(null);
    setModo('form');
  };

  const handleEditar = (agendamento) => {
    setAgendamentoEditando(agendamento);
    setModo('form');
  };

  const handleCancelar = () => {
    setModo('listar');
    setAgendamentoEditando(null);
  };

  const handleSubmit = async (dados) => {
    try {
      setLoading(true);
      let response;
      if (modo === 'form' && agendamentoEditando) {
        response = await agendamentoService.atualizar(agendamentoEditando.id_agendamento, dados);
      } else {
        response = await agendamentoService.criar(dados);
      }
      if (response.status === 'ok') {
        showToast(agendamentoEditando ? 'Agendamento atualizado com sucesso!' : 'Agendamento realizado com sucesso!');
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
          <h2 className="fw-bold text-primary mb-1">Agendamentos</h2>
          <p className="text-muted mb-0">Gerencie os agendamentos de monitorias</p>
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
              {agendamentoEditando ? 'Editar Agendamento' : 'Novo Agendamento'}
            </h5>
          </div>
          <div className="card-body">
            <AgendamentoForm
              agendamento={agendamentoEditando}
              onSubmit={handleSubmit}
              onCancel={handleCancelar}
              loading={loading}
            />
          </div>
        </div>
      ) : (
        <AgendamentoList onEdit={handleEditar} onNovo={handleNovo} />
      )}
    </div>
  );
}

export default AgendamentosPage;