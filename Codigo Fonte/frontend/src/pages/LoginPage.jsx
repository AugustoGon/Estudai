import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    senha: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { login, error: authError, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Navegar para /estudantes quando autenticado (após login ou reload)
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/estudantes', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (authError) {
      setErrors({ form: authError });
      clearError();
    }
  }, [authError, clearError]);

  const validate = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email é obrigatório.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Email inválido.';
    }

    if (!formData.senha) {
      newErrors.senha = 'Senha é obrigatória.';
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
    const result = await login(formData.email.trim().toLowerCase(), formData.senha);
    setSubmitting(false);

    if (result.success) {
      // Navegação será feita pelo useEffect quando isAuthenticated ficar true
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
          <p className="text-muted">Entre na sua conta</p>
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
                <label htmlFor="email" className="form-label fw-medium">Email</label>
                <input
                  type="email"
                  className={`form-control form-control-lg ${errors.email ? 'is-invalid' : ''}`}
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="seu@email.com"
                  autoComplete="email"
                  required
                  disabled={submitting}
                />
                {errors.email && <div className="invalid-feedback">{errors.email}</div>}
              </div>

              <div className="mb-4">
                <label htmlFor="senha" className="form-label fw-medium">Senha</label>
                <input
                  type="password"
                  className={`form-control form-control-lg ${errors.senha ? 'is-invalid' : ''}`}
                  id="senha"
                  name="senha"
                  value={formData.senha}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  disabled={submitting}
                />
                {errors.senha && <div className="invalid-feedback">{errors.senha}</div>}
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 py-3 fw-semibold"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Entrando...
                  </>
                ) : (
                  'Entrar'
                )}
              </button>
            </form>

            <div className="text-center mt-4">
              <p className="text-muted mb-0">
                Não tem conta?{' '}
                <Link to="/register" className="fw-medium text-primary">
                  Cadastre-se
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

export default LoginPage;