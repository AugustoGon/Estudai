import { useState, useEffect } from 'react';
import estudanteService from '../services/estudanteService';
import disciplinaService from '../services/disciplinaService';

const MODALIDADES = [
  { value: 'PRESENCIAL', label: 'Presencial' },
  { value: 'ONLINE', label: 'Online' },
  { value: 'HIBRIDA', label: 'Híbrida' },
];

const STATUS = [
  { value: 'DISPONIVEL', label: 'Disponível' },
  { value: 'INDISPONIVEL', label: 'Indisponível' },
  { value: 'CANCELADA', label: 'Cancelada' },
  { value: 'FINALIZADA', label: 'Finalizada' },
];

function MonitoriaForm({ monitoria, onSubmit, onCancel, loading }) {
  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    data_hora: '',
    modalidade: '',
    vagas: '',
    status: 'DISPONIVEL',
    id_estudante: '',
    id_disciplina: '',
  });
  const [errors, setErrors] = useState({});
  const [isEdit, setIsEdit] = useState(false);
  const [estudantes, setEstudantes] = useState([]);
  const [disciplinas, setDisciplinas] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  useEffect(() => {
    carregarOpcoes();
  }, []);

  const carregarOpcoes = async () => {
    try {
      setLoadingOptions(true);
      const [estResp, discResp] = await Promise.all([
        estudanteService.listar(),
        disciplinaService.listar(),
      ]);
      if (estResp.status === 'ok') setEstudantes(estResp.data);
      if (discResp.status === 'ok') setDisciplinas(discResp.data);
    } catch (err) {
      console.error('Erro ao carregar opções:', err);
    } finally {
      setLoadingOptions(false);
    }
  };

  useEffect(() => {
    if (monitoria) {
      // Converter data_hora para formato datetime-local (YYYY-MM-DDTHH:mm)
      let dataHoraFormatada = '';
      if (monitoria.data_hora) {
        const date = new Date(monitoria.data_hora);
        dataHoraFormatada = date.toISOString().slice(0, 16);
      }

      setFormData({
        titulo: monitoria.titulo || '',
        descricao: monitoria.descricao || '',
        data_hora: dataHoraFormatada,
        modalidade: monitoria.modalidade || '',
        vagas: monitoria.vagas || '',
        status: monitoria.status || 'DISPONIVEL',
        id_estudante: monitoria.id_estudante || '',
        id_disciplina: monitoria.id_disciplina || '',
      });
      setIsEdit(true);
    } else {
      setFormData({
        titulo: '',
        descricao: '',
        data_hora: '',
        modalidade: '',
        vagas: '',
        status: 'DISPONIVEL',
        id_estudante: '',
        id_disciplina: '',
      });
      setIsEdit(false);
    }
    setErrors({});
  }, [monitoria]);

  const validate = () => {
    const newErrors = {};

    if (!formData.titulo.trim()) {
      newErrors.titulo = 'Título é obrigatório.';
    } else if (formData.titulo.trim().length > 200) {
      newErrors.titulo = 'Título deve ter no máximo 200 caracteres.';
    }

    if (!formData.data_hora) {
      newErrors.data_hora = 'Data e hora são obrigatórias.';
    } else {
      const dataHora = new Date(formData.data_hora);
      if (isNaN(dataHora.getTime())) {
        newErrors.data_hora = 'Data e hora inválidas.';
      }
    }

    if (!formData.modalidade) {
      newErrors.modalidade = 'Modalidade é obrigatória.';
    }

    if (!formData.vagas) {
      newErrors.vagas = 'Vagas é obrigatório.';
    } else {
      const vagas = Number(formData.vagas);
      if (isNaN(vagas) || vagas < 1 || vagas > 100) {
        newErrors.vagas = 'Vagas deve ser um número entre 1 e 100.';
      }
    }

    if (!formData.id_estudante) {
      newErrors.id_estudante = 'Estudante (monitor) é obrigatório.';
    }

    if (!formData.id_disciplina) {
      newErrors.id_disciplina = 'Disciplina é obrigatória.';
    }

    if (formData.descricao && formData.descricao.length > 1000) {
      newErrors.descricao = 'Descrição deve ter no máximo 1000 caracteres.';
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
        titulo: formData.titulo.trim(),
        descricao: formData.descricao.trim() || null,
        data_hora: formData.data_hora,
        modalidade: formData.modalidade,
        vagas: Number(formData.vagas),
        status: formData.status,
        id_estudante: Number(formData.id_estudante),
        id_disciplina: Number(formData.id_disciplina),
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
        <p className="mt-2 text-muted">Carregando estudantes e disciplinas...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="needs-validation" noValidate>
      <div className="row g-3">
        <div className="col-md-8">
          <label htmlFor="titulo" className="form-label fw-medium">
            Título <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            className={`form-control ${errors.titulo ? 'is-invalid' : ''}`}
            id="titulo"
            name="titulo"
            value={formData.titulo}
            onChange={handleChange}
            placeholder="Ex: Monitoria de AED - Turma 1"
            disabled={loading}
            required
          />
          {errors.titulo && <div className="invalid-feedback">{errors.titulo}</div>}
        </div>

        <div className="col-md-4">
          <label htmlFor="modalidade" className="form-label fw-medium">
            Modalidade <span className="text-danger">*</span>
          </label>
          <select
            className={`form-select ${errors.modalidade ? 'is-invalid' : ''}`}
            id="modalidade"
            name="modalidade"
            value={formData.modalidade}
            onChange={handleChange}
            disabled={loading}
            required
          >
            <option value="">Selecione...</option>
            {MODALIDADES.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
          {errors.modalidade && <div className="invalid-feedback">{errors.modalidade}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="data_hora" className="form-label fw-medium">
            Data e Hora <span className="text-danger">*</span>
          </label>
          <input
            type="datetime-local"
            className={`form-control ${errors.data_hora ? 'is-invalid' : ''}`}
            id="data_hora"
            name="data_hora"
            value={formData.data_hora}
            onChange={handleChange}
            disabled={loading}
            required
          />
          {errors.data_hora && <div className="invalid-feedback">{errors.data_hora}</div>}
        </div>

        <div className="col-md-3">
          <label htmlFor="vagas" className="form-label fw-medium">
            Vagas <span className="text-danger">*</span>
          </label>
          <input
            type="number"
            className={`form-control ${errors.vagas ? 'is-invalid' : ''}`}
            id="vagas"
            name="vagas"
            value={formData.vagas}
            onChange={handleChange}
            min="1"
            max="100"
            disabled={loading}
            required
          />
          {errors.vagas && <div className="invalid-feedback">{errors.vagas}</div>}
        </div>

        <div className="col-md-3">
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

        <div className="col-md-6">
          <label htmlFor="id_estudante" className="form-label fw-medium">
            Monitor (Estudante) <span className="text-danger">*</span>
          </label>
          <select
            className={`form-select ${errors.id_estudante ? 'is-invalid' : ''}`}
            id="id_estudante"
            name="id_estudante"
            value={formData.id_estudante}
            onChange={handleChange}
            disabled={loading}
            required
          >
            <option value="">Selecione o monitor...</option>
            {estudantes.map(e => (
              <option key={e.id_estudante} value={e.id_estudante}>
                {e.nome} ({e.email})
              </option>
            ))}
          </select>
          {errors.id_estudante && <div className="invalid-feedback">{errors.id_estudante}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="id_disciplina" className="form-label fw-medium">
            Disciplina <span className="text-danger">*</span>
          </label>
          <select
            className={`form-select ${errors.id_disciplina ? 'is-invalid' : ''}`}
            id="id_disciplina"
            name="id_disciplina"
            value={formData.id_disciplina}
            onChange={handleChange}
            disabled={loading}
            required
          >
            <option value="">Selecione a disciplina...</option>
            {disciplinas.map(d => (
              <option key={d.id_disciplina} value={d.id_disciplina}>
                {d.nome} ({d.curso})
              </option>
            ))}
          </select>
          {errors.id_disciplina && <div className="invalid-feedback">{errors.id_disciplina}</div>}
        </div>

        <div className="col-12">
          <label htmlFor="descricao" className="form-label fw-medium">
            Descrição
          </label>
          <textarea
            className={`form-control ${errors.descricao ? 'is-invalid' : ''}`}
            id="descricao"
            name="descricao"
            value={formData.descricao}
            onChange={handleChange}
            rows={3}
            placeholder="Descrição opcional da monitoria (máx. 1000 caracteres)"
            disabled={loading}
          />
          {errors.descricao && <div className="invalid-feedback">{errors.descricao}</div>}
          <div className="form-text">
            {formData.descricao.length}/1000 caracteres
          </div>
        </div>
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
            'Cadastrar'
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

export default MonitoriaForm;