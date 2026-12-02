import { useState, useEffect } from 'react';

function EstudanteForm({ estudante, onSubmit, onCancel, loading }) {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    senha: '',
    curso: '',
    semestre: '',
  });
  const [errors, setErrors] = useState({});
  const [isEdit, setIsEdit] = useState(false);

  useEffect(() => {
    if (estudante) {
      setFormData({
        nome: estudante.nome || '',
        email: estudante.email || '',
        senha: '',
        curso: estudante.curso || '',
        semestre: estudante.semestre || '',
      });
      setIsEdit(true);
    } else {
      setFormData({
        nome: '',
        email: '',
        senha: '',
        curso: '',
        semestre: '',
      });
      setIsEdit(false);
    }
    setErrors({});
  }, [estudante]);

  const validate = () => {
    const newErrors = {};

    if (!formData.nome.trim()) {
      newErrors.nome = 'Nome é obrigatório.';
    } else if (formData.nome.trim().length > 150) {
      newErrors.nome = 'Nome deve ter no máximo 150 caracteres.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email é obrigatório.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Email inválido.';
    } else if (formData.email.trim().length > 150) {
      newErrors.email = 'Email deve ter no máximo 150 caracteres.';
    }

    if (!isEdit && !formData.senha.trim()) {
      newErrors.senha = 'Senha é obrigatória.';
    } else if (formData.senha && formData.senha.length < 6) {
      newErrors.senha = 'Senha deve ter no mínimo 6 caracteres.';
    }

    if (!formData.curso.trim()) {
      newErrors.curso = 'Curso é obrigatório.';
    } else if (formData.curso.trim().length > 100) {
      newErrors.curso = 'Curso deve ter no máximo 100 caracteres.';
    }

    if (formData.semestre && (isNaN(Number(formData.semestre)) || Number(formData.semestre) < 1 || Number(formData.semestre) > 20)) {
      newErrors.semestre = 'Semestre deve ser um número entre 1 e 20.';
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
        email: formData.email.trim().toLowerCase(),
        curso: formData.curso.trim(),
        semestre: formData.semestre ? Number(formData.semestre) : null,
      };
      if (!isEdit || formData.senha.trim()) {
        submitData.senha = formData.senha;
      }
      onSubmit(submitData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="needs-validation" noValidate>
      <div className="row g-3">
        <div className="col-md-6">
          <label htmlFor="nome" className="form-label fw-medium">
            Nome completo <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            className={`form-control ${errors.nome ? 'is-invalid' : ''}`}
            id="nome"
            name="nome"
            value={formData.nome}
            onChange={handleChange}
            placeholder="João Silva"
            disabled={loading}
            required
          />
          {errors.nome && <div className="invalid-feedback">{errors.nome}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="email" className="form-label fw-medium">
            Email <span className="text-danger">*</span>
          </label>
          <input
            type="email"
            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="joao@exemplo.com"
            disabled={loading}
            required
          />
          {errors.email && <div className="invalid-feedback">{errors.email}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="senha" className="form-label fw-medium">
            Senha {!isEdit && <span className="text-danger">*</span>}
          </label>
          <input
            type="password"
            className={`form-control ${errors.senha ? 'is-invalid' : ''}`}
            id="senha"
            name="senha"
            value={formData.senha}
            onChange={handleChange}
            placeholder={isEdit ? 'Deixe em branco para não alterar' : 'Mínimo 6 caracteres'}
            disabled={loading}
            required={!isEdit}
            autoComplete={isEdit ? 'off' : 'new-password'}
          />
          {errors.senha && <div className="invalid-feedback">{errors.senha}</div>}
          {isEdit && <div className="form-text">Deixe em branco para manter a senha atual.</div>}
        </div>

        <div className="col-md-6">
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
            placeholder="Engenharia de Software"
            disabled={loading}
            required
          />
          {errors.curso && <div className="invalid-feedback">{errors.curso}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="semestre" className="form-label fw-medium">
            Semestre
          </label>
          <input
            type="number"
            className={`form-control ${errors.semestre ? 'is-invalid' : ''}`}
            id="semestre"
            name="semestre"
            value={formData.semestre}
            onChange={handleChange}
            placeholder="3"
            min="1"
            max="20"
            disabled={loading}
          />
          {errors.semestre && <div className="invalid-feedback">{errors.semestre}</div>}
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

export default EstudanteForm;