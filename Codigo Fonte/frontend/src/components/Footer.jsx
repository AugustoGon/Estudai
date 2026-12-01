import { Link } from 'react-router-dom';

function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    { path: '/estudantes', label: 'Estudantes' },
    { path: '/disciplinas', label: 'Disciplinas' },
    { path: '/tarefas', label: 'Tarefas' },
    { path: '/monitorias', label: 'Monitorias' },
    { path: '/agendamentos', label: 'Agendamentos' },
  ];

  return (
    <footer className="footer" role="contentinfo">
      <div className="container">
        <div className="row">
          <div className="col-lg-4 mb-4 mb-lg-0">
            <Link className="footer-brand" to="/" aria-label="Estudaí - Página inicial">
              <span className="brand-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <rect x="3" y="7" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="2"/>
                  <path d="M3 11h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M9 7V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M15 7V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </span>
              Estudaí
            </Link>
            <p className="footer-tagline">
              Conectando estudantes, compartilhando conhecimento.
            </p>
            <nav className="footer-links" aria-label="Links do rodapé">
              {footerLinks.map((link) => (
                <Link key={link.path} to={link.path}>{link.label}</Link>
              ))}
            </nav>
          </div>

          <div className="col-lg-8">
            <div className="footer-divider d-flex flex-column flex-lg-row justify-content-between align-items-center">
              <p className="footer-copyright mb-0">
                &copy; {currentYear} Estudaí. Todos os direitos reservados.
              </p>
              <p className="footer-academic mb-0">
                Projeto acadêmico — Desenvolvido por estudantes
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;