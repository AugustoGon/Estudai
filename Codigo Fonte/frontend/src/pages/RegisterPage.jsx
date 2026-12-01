import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function RegisterPage() {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    senha: '',
    confirmarSenha: '',
    curso: '',
    semestre: '',
    sou_monitor: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { register, error: authError, clearError } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (authError) {
      setErrors({ form: authError });
      clearError();
    }
  }, [authError, clearError]);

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

    if (!formData.senha) {
      newErrors.senha = 'Senha é obrigatória.';
    } else if (formData.senha.length < 6) {
      newErrors.senha = 'Senha deve ter no mínimo 6 caracteres.';
    }

    if (formData.senha !== formData.confirmarSenha) {
      newErrors.confirmarSenha = 'As senhas não conferem.';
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    const submitData = {
      nome: formData.nome.trim(),
      email: formData.email.trim().toLowerCase(),
      senha: formData.senha,
      curso: formData.curso.trim(),
      semestre: formData.semestre ? Number(formData.semestre) : null,
      sou_monitor: formData.sou_monitor,
    };

    const result = await register(submitData);
    setSubmitting(false);

    if (result.success) {
      navigate('/estudantes');
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5 px-3">
      <div className="w-100" style={{ maxWidth: '420px' }}>
        <div className="text-center mb-4">
          <Link to="/" className="text-decoration-none" aria-label="Estudaí - Página inicial">
            <span className="brand-icon d-inline-flex" style={{ width: '56px', height: '56px' }} aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <rect x="3" y="7" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="2"/>
                <path d="M3 11h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <path d="M9 7V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <path d="M15 7V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </span>
          </Link>
          <h1 className="h3 fw-bold text-primary mt-3">Estudaí</h1>
          <p className="text-muted">Crie sua conta de estudante</p>
        </div>

        <div className="card shadow-sm border-0">
          <div className="card-body p-4 p-md-5">
            {errors.form && (
              <div className="alert alert-danger alert-dismissible fade show" role="alert">
                {errors.form}
                <button type="button" className="btn-close" onClick={() => setErrors(prev => ({ ...prev, form: '' }))} aria-label="Fechar"></button>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="nome" className="form-label fw-medium">Nome completo <span className="text-danger">*</span></label>
                <input
                  type="text"
                  className={`form-control form-control-lg ${errors.nome ? 'is-invalid' : ''}`}
                  id="nome"
                  name="nome"
                  value={formData.nome}
                  onChange={handleChange}
                  placeholder="João Silva"
                  required
                  disabled={submitting}
                  autoComplete="name"
                />
                {errors.nome && <div className="invalid-feedback">{errors.nome}</div>}
              </div>

              <div className="mb-3">
                <label htmlFor="email" className="form-label fw-medium">Email <span className="text-danger">*</span></label>
                <input
                  type="email"
                  className={`form-control form-control-lg ${errors.email ? 'is-invalid' : ''}`}
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="seu@email.com"
                  required
                  disabled={submitting}
                  autoComplete="email"
                />
                {errors.email && <div className="invalid-feedback">{errors.email}</div>}
              </div>

              <div className="mb-3">
                <label htmlFor="senha" className="form-label fw-medium">Senha <span className="text-danger">*</span></label>
                <input
                  type="password"
                  className={`form-control form-control-lg ${errors.senha ? 'is-invalid' : ''}`}
                  id="senha"
                  name="senha"
                  value={formData.senha}
                  onChange={handleChange}
                  placeholder="Mínimo 6 caracteres"
                  required
                  disabled={submitting}
                  autoComplete="new-password"
                />
                {errors.senha && <div className="invalid-feedback">{errors.senha}</div>}
              </div>

              <div className="mb-3">
                <label htmlFor="confirmarSenha" className="form-label fw-medium">Confirmar senha <span className="text-danger">*</span></label>
                <input
                  type="password"
                  className={`form-control form-control-lg ${errors.confirmarSenha ? 'is-invalid' : ''}`}
                  id="confirmarSenha"
                  name="confirmarSenha"
                  value={formData.confirmarSenha}
                  onChange={handleChange}
                  placeholder="Repita a senha"
                  required
                  disabled={submitting}
                  autoComplete="new-password"
                />
                {errors.confirmarSenha && <div className="invalid-feedback">{errors.confirmarSenha}</div>}
              </div>

              <div className="mb-3">
                <label htmlFor="curso" className="form-label fw-medium">Curso <span className="text-danger">*</span></label>
                <input
                  type="text"
                  className={`form-control form-control-lg ${errors.curso ? 'is-invalid' : ''}`}
                  id="curso"
                  name="curso"
                  value={formData.curso}
                  onChange={handleChange}
                  placeholder="Ex: Engenharia de Software, ADS, Ciência da Computação"
                  required
                  disabled={submitting}
                />
                {errors.curso && <div className="invalid-feedback">{errors.curso}</div>}
              </div>

              <div className="mb-4">
                <label htmlFor="semestre" className="form-label fw-medium">Semestre</label>
                <input
                  type="number"
                  className={`form-control form-control-lg ${errors.semestre ? 'is-invalid' : ''}`}
                  id="semestre"
                  name="semestre"
                  value={formData.semestre}
                  onChange={handleChange}
                  placeholder="Ex: 3"
                  min="1"
                  max="20"
                  disabled={submitting}
                />
                {errors.semestre && <div className="invalid-feedback">{errors.semestre}</div>}
                <div className="form-text">Opcional. Seu semestre atual.</div>
              </div>

              <div className="mb-4">
                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="sou_monitor"
                    name="sou_monitor"
                    checked={formData.sou_monitor}
                    onChange={(e) => setFormData(prev => ({ ...prev, sou_monitor: e.target.checked }))}
                    disabled={submitting}
                  />
                  <label className="form-check-label fw-medium" htmlFor="sou_monitor">
                    Sou monitor
                  </label>
                  <div className="form-text text-muted">
                    Marque se você deseja atuar como monitor. Sua solicitação será analisada pela equipe.
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 py-3 fw-semibold"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Cadastrando...
                  </>
                ) : (
                  'Cadastrar'
                )}
              </button>
            </form>

            <div className="text-center mt-4">
              <p className="text-muted mb-0">
                Já tem conta?{' '}
                <Link to="/login" className="fw-medium text-primary">
                  Entre agora
                </Link>
              </p>
            </div>
          </div>
        </div>

        <p className="text-center text-muted small mt-4">
          <Link href="/" className="text-decoration-none">← Voltar ao início</Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;