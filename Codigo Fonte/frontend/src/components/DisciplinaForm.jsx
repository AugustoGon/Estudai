import { useState, useEffect } from 'react';

function DisciplinaForm({ disciplina, onSubmit, onCancel, loading }) {
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    curso: '',
  });
  const [errors, setErrors] = useState({});
  const [isEdit, setIsEdit] = useState(false);

  useEffect(() => {
    if (disciplina) {
      setFormData({
        nome: disciplina.nome || '',
        descricao: disciplina.descricao || '',
        curso: disciplina.curso || '',
      });
      setIsEdit(true);
    } else {
      setFormData({
        nome: '',
        descricao: '',
        curso: '',
      });
      setIsEdit(false);
    }
    setErrors({});
  }, [disciplina]);

  const validate = () => {
    const newErrors = {};

    if (!formData.nome.trim()) {
      newErrors.nome = 'Nome é obrigatório.';
    } else if (formData.nome.trim().length > 150) {
      newErrors.nome = 'Nome deve ter no máximo 150 caracteres.';
    }

    if (!formData.curso.trim()) {
      newErrors.curso = 'Curso é obrigatório.';
    } else if (formData.curso.trim().length > 100) {
      newErrors.curso = 'Curso deve ter no máximo 100 caracteres.';
    }

    if (formData.descricao && formData.descricao.length > 500) {
      newErrors.descricao = 'Descrição deve ter no máximo 500 caracteres.';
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
        nome: formData.nome.trim(),
        curso: formData.curso.trim(),
        descricao: formData.descricao.trim() || null,
      };
      onSubmit(submitData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="needs-validation" noValidate>
      <div className="row g-3">
        <div className="col-md-8">
          <label htmlFor="nome" className="form-label fw-medium">
            Nome da Disciplina <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            className={`form-control ${errors.nome ? 'is-invalid' : ''}`}
            id="nome"
            name="nome"
            value={formData.nome}
            onChange={handleChange}
            placeholder="Ex: Algoritmos e Estruturas de Dados"
            disabled={loading}
            required
          />
          {errors.nome && <div className="invalid-feedback">{errors.nome}</div>}
        </div>

        <div className="col-md-4">
          <label htmlFor="curso" className="form-label fw-medium">
            Curso <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            className={`form-control ${errors.curso ? 'is-invalid' : ''}`}
            id="curso"
            name="curso"
            value={formData.curso}
            onChange={handleChange}
            placeholder="Ex: Ciência da Computação"
            disabled={loading}
            required
          />
          {errors.curso && <div className="invalid-feedback">{errors.curso}</div>}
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
            rows={4}
            placeholder="Descrição opcional da disciplina (máx. 500 caracteres)"
            disabled={loading}
          />
          {errors.descricao && <div className="invalid-feedback">{errors.descricao}</div>}
          <div className="form-text">
            {formData.descricao.length}/500 caracteres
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

export default DisciplinaForm;