import { useState } from 'react';
import MonitoriaForm from '../components/MonitoriaForm';
import MonitoriaList from '../components/MonitoriaList';
import monitoriaService from '../services/monitoriaService';

function MonitoriasPage() {
  const [modo, setModo] = useState('listar');
  const [monitoriaEditando, setMonitoriaEditando] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleNovo = () => {
    setMonitoriaEditando(null);
    setModo('form');
  };

  const handleEditar = (monitoria) => {
    setMonitoriaEditando(monitoria);
    setModo('form');
  };

  const handleCancelar = () => {
    setModo('listar');
    setMonitoriaEditando(null);
  };

  const handleSubmit = async (dados) => {
    try {
      setLoading(true);
      let response;
      if (modo === 'form' && monitoriaEditando) {
        response = await monitoriaService.atualizar(monitoriaEditando.id_monitoria, dados);
      } else {
        response = await monitoriaService.criar(dados);
      }
      if (response.status === 'ok') {
        showToast(monitoriaEditando ? 'Monitoria atualizada com sucesso!' : 'Monitoria cadastrada com sucesso!');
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
          <h2 className="fw-bold text-primary mb-1">Monitorias</h2>
          <p className="text-muted mb-0">Gerencie as monitorias oferecidas</p>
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
              {monitoriaEditando ? 'Editar Monitoria' : 'Nova Monitoria'}
            </h5>
          </div>
          <div className="card-body">
            <MonitoriaForm
              monitoria={monitoriaEditando}
              onSubmit={handleSubmit}
              onCancel={handleCancelar}
              loading={loading}
            />
          </div>
        </div>
      ) : (
        <MonitoriaList onEdit={handleEditar} onNovo={handleNovo} />
      )}
    </div>
  );
}

export default MonitoriasPage;