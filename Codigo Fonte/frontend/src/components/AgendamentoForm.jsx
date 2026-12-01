import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import monitoriaService from '../services/monitoriaService';

const STATUS = [
  { value: 'PENDENTE', label: 'Pendente' },
  { value: 'CONFIRMADO', label: 'Confirmado' },
  { value: 'CANCELADO', label: 'Cancelado' },
  { value: 'REALIZADO', label: 'Realizado' },
];

function AgendamentoForm({ agendamento, onSubmit, onCancel, loading }) {
  const { user, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    id_monitoria: '',
    status: 'PENDENTE',
  });
  const [errors, setErrors] = useState({});
  const [isEdit, setIsEdit] = useState(false);
  const [monitorias, setMonitorias] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [vagasInfo, setVagasInfo] = useState(null);

  useEffect(() => {
    carregarOpcoes();
  }, []);

  const carregarOpcoes = async () => {
    try {
      setLoadingOptions(true);
      const monResp = await monitoriaService.listar();
      if (monResp.status === 'ok') {
        // Filtrar apenas monitorias disponíveis
        const disponiveis = monResp.data.filter(m => m.status === 'DISPONIVEL');
        setMonitorias(disponiveis);
      }
    } catch (err) {
      console.error('Erro ao carregar opções:', err);
    } finally {
      setLoadingOptions(false);
    }
  };

  // Atualizar info de vagas quando monitoria muda
  useEffect(() => {
    if (formData.id_monitoria) {
      const monitoria = monitorias.find(m => m.id_monitoria === Number(formData.id_monitoria));
      if (monitoria) {
        setVagasInfo(monitoria);
      }
    } else {
      setVagasInfo(null);
    }
  }, [formData.id_monitoria, monitorias]);

  useEffect(() => {
    if (agendamento) {
      setFormData({
        id_monitoria: agendamento.id_monitoria || '',
        status: agendamento.status || 'PENDENTE',
      });
      setIsEdit(true);
    } else {
      setFormData({
        id_monitoria: '',
        status: 'PENDENTE',
      });
      setIsEdit(false);
    }
    setErrors({});
  }, [agendamento]);

  const validate = () => {
    const newErrors = {};

    if (!formData.id_monitoria) {
      newErrors.id_monitoria = 'Monitoria é obrigatória.';
    } else if (vagasInfo) {
      // Verificar se o estudante é o monitor da monitoria
      const monitoria = monitorias.find(m => m.id_monitoria === Number(formData.id_monitoria));
      if (monitoria && monitoria.id_estudante === user?.id_estudante) {
        newErrors.id_monitoria = 'Não é possível agendar a própria monitoria.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      const submitData = {
        id_monitoria: Number(formData.id_monitoria),
        status: formData.status,
      };
      onSubmit(submitData);
    }
  };

  if (loadingOptions) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Carregando...</span>
        </div>
        <p className="mt-2 text-muted">Carregando monitorias...</p>
      </div>
    );
  }

  // Se não está autenticado, não renderiza o formulário
  if (!isAuthenticated || !user) {
    return (
      <div className="alert alert-warning text-center">
        Você precisa estar logado para agendar monitorias.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="needs-validation" noValidate>
      <div className="row g-3">
        {/* Campo oculto para o ID do estudante autenticado */}
        <input type="hidden" name="id_estudante" value={user.id_estudante} />

        <div className="col-md-8">
          <label htmlFor="id_monitoria" className="form-label fw-medium">
            Monitoria <span className="text-danger">*</span>
          </label>
          <select
            className={`form-select ${errors.id_monitoria ? 'is-invalid' : ''}`}
            id="id_monitoria"
            name="id_monitoria"
            value={formData.id_monitoria}
            onChange={handleChange}
            disabled={loading || isEdit}
            required
          >
            <option value="">Selecione a monitoria...</option>
            {monitorias.map(m => (
              <option key={m.id_monitoria} value={m.id_monitoria}>
                {m.titulo} - {m.disciplina_nome} ({m.modalidade})
                {m.vagas && ` - Vagas: ${m.vagas}`}
              </option>
            ))}
          </select>
          {errors.id_monitoria && <div className="invalid-feedback">{errors.id_monitoria}</div>}
        </div>

        {vagasInfo && (
          <div className="col-12">
            <div className="alert alert-info mb-3">
              <strong>Info da Monitoria:</strong>
              <div className="row mt-2">
                <div className="col-md-3">
                  <small className="text-muted">Data/Hora</small>
                  <div>{new Date(vagasInfo.data_hora).toLocaleString('pt-BR')}</div>
                </div>
                <div className="col-md-3">
                  <small className="text-muted">Modalidade</small>
                  <div><span className="badge bg-primary">{vagasInfo.modalidade}</span></div>
                </div>
                <div className="col-md-3">
                  <small className="text-muted">Vagas Totais</small>
                  <div><span className="badge bg-secondary">{vagasInfo.vagas}</span></div>
                </div>
                <div className="col-md-3">
                  <small className="text-muted">Monitor</small>
                  <div>{vagasInfo.estudante_nome}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {isEdit && (
          <div className="col-md-6">
            <label htmlFor="status" className="form-label fw-medium">
              Status
            </label>
            <select
              className="form-select"
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={loading}
            >
              {STATUS.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        )}

        {!isEdit && (
          <div className="col-12">
            <div className="alert alert-warning">
              <strong>Regra:</strong> Não é permitido agendar a própria monitoria.
              O status inicial será <strong>PENDENTE</strong>.
            </div>
          </div>
        )}
      </div>

      <div className="d-flex gap-2 mt-4">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Salvando...
            </>
          ) : isEdit ? (
            'Atualizar'
          ) : (
            'Agendar'
          )}
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={onCancel}
          disabled={loading}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

export default AgendamentoForm;