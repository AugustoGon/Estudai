import { useState, useEffect } from 'react';
import estudanteService from '../services/estudanteService';
import disciplinaService from '../services/disciplinaService';

const TIPOS = [
  { value: 'TRABALHO', label: 'Trabalho' },
  { value: 'PROVA', label: 'Prova' },
  { value: 'LISTA_EXERCICIOS', label: 'Lista de Exercícios' },
  { value: 'PROJETO', label: 'Projeto' },
  { value: 'LEITURA', label: 'Leitura' },
  { value: 'OUTRO', label: 'Outro' },
];

const STATUS = [
  { value: 'PENDENTE', label: 'Pendente' },
  { value: 'EM_ANDAMENTO', label: 'Em Andamento' },
  { value: 'CONCLUIDA', label: 'Concluída' },
  { value: 'CANCELADA', label: 'Cancelada' },
];

function TarefaForm({ tarefa, onSubmit, onCancel, loading }) {
  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    tipo: '',
    prazo: '',
    status: 'PENDENTE',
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
    if (tarefa) {
      // Converter prazo para formato datetime-local (YYYY-MM-DDTHH:mm)
      let prazoFormatado = '';
      if (tarefa.prazo) {
        const date = new Date(tarefa.prazo);
        prazoFormatado = date.toISOString().slice(0, 16);
      }

      setFormData({
        titulo: tarefa.titulo || '',
        descricao: tarefa.descricao || '',
        tipo: tarefa.tipo || '',
        prazo: prazoFormatado,
        status: tarefa.status || 'PENDENTE',
        id_estudante: tarefa.id_estudante || '',
        id_disciplina: tarefa.id_disciplina || '',
      });
      setIsEdit(true);
    } else {
      setFormData({
        titulo: '',
        descricao: '',
        tipo: '',
        prazo: '',
        status: 'PENDENTE',
        id_estudante: '',
        id_disciplina: '',
      });
      setIsEdit(false);
    }
    setErrors({});
  }, [tarefa]);

  const validate = () => {
    const newErrors = {};

    if (!formData.titulo.trim()) {
      newErrors.titulo = 'Título é obrigatório.';
    } else if (formData.titulo.trim().length > 200) {
      newErrors.titulo = 'Título deve ter no máximo 200 caracteres.';
    }

    if (!formData.tipo) {
      newErrors.tipo = 'Tipo é obrigatório.';
    }

    if (!formData.prazo) {
      newErrors.prazo = 'Prazo é obrigatório.';
    } else {
      const prazoDate = new Date(formData.prazo);
      if (isNaN(prazoDate.getTime())) {
        newErrors.prazo = 'Prazo inválido.';
      }
    }

    if (!formData.id_estudante) {
      newErrors.id_estudante = 'Estudante é obrigatório.';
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
        tipo: formData.tipo,
        prazo: formData.prazo,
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
            placeholder="Ex: Lista de exercícios 1"
            disabled={loading}
            required
          />
          {errors.titulo && <div className="invalid-feedback">{errors.titulo}</div>}
        </div>

        <div className="col-md-4">
          <label htmlFor="tipo" className="form-label fw-medium">
            Tipo <span className="text-danger">*</span>
          </label>
          <select
            className={`form-select ${errors.tipo ? 'is-invalid' : ''}`}
            id="tipo"
            name="tipo"
            value={formData.tipo}
            onChange={handleChange}
            disabled={loading}
            required
          >
            <option value="">Selecione...</option>
            {TIPOS.map(t => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          {errors.tipo && <div className="invalid-feedback">{errors.tipo}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="prazo" className="form-label fw-medium">
            Prazo <span className="text-danger">*</span>
          </label>
          <input
            type="datetime-local"
            className={`form-control ${errors.prazo ? 'is-invalid' : ''}`}
            id="prazo"
            name="prazo"
            value={formData.prazo}
            onChange={handleChange}
            disabled={loading}
            required
          />
          {errors.prazo && <div className="invalid-feedback">{errors.prazo}</div>}
        </div>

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

        <div className="col-md-6">
          <label htmlFor="id_estudante" className="form-label fw-medium">
            Estudante <span className="text-danger">*</span>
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
            <option value="">Selecione um estudante...</option>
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
            <option value="">Selecione uma disciplina...</option>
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
            placeholder="Descrição opcional da tarefa (máx. 1000 caracteres)"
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

export default TarefaForm;