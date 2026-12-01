function Hero() {
  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-6 hero-content">
            <span className="hero-badge" aria-hidden="true">
              <span>Plataforma acadêmica colaborativa</span>
            </span>
            <h1 id="hero-title" className="display-hero hero-title">
              Conectando estudantes,<br />compartilhando conhecimento.
            </h1>
            <p className="lead-lg hero-description">
              Organize sua rotina acadêmica, gerencie tarefas, encontre monitorias
              e agende horários — tudo em um só lugar feito por estudantes, para estudantes.
            </p>
            <div className="hero-buttons">
              <a href="/estudantes" className="btn btn-primary btn-lg" role="button">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-2" aria-hidden="true">
                  <path d="M12 5v14M5 12h14"></path>
                </svg>
                Começar agora
              </a>
              <a href="#como-funciona" className="btn btn-outline-primary btn-lg" role="button">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-2" aria-hidden="true">
                  <path d="M12 5v14M19 12H5"></path>
                </svg>
                Como funciona
              </a>
            </div>
          </div>

          <div className="col-lg-6 d-none d-lg-block">
            <div className="hero-illustration position-relative" style={{ height: '400px' }} aria-hidden="true">
              {/* Floating shapes */}
              <div className="floating-shape"></div>
              <div className="floating-shape"></div>
              <div className="floating-shape"></div>

              {/* Central illustration - stylized book/graduation cap */}
              <div className="position-absolute top-50 start-50 translate-middle">
                <svg width="320" height="320" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Background circles */}
                  <circle cx="100" cy="100" r="90" stroke="url(#grad1)" strokeWidth="3" strokeDasharray="8 12" opacity="0.3"/>
                  <circle cx="100" cy="100" r="70" stroke="url(#grad2)" strokeWidth="2" strokeDasharray="6 10" opacity="0.4"/>
                  
                  {/* Book icon */}
                  <path d="M50 60 L50 140 Q50 155 65 155 L135 155 Q150 155 150 140 L150 60 Q150 45 135 45 L65 45 Q50 45 50 60 Z" 
                    fill="url(#gradBook)" stroke="url(#gradStroke)" strokeWidth="1.5"/>
                  
                  {/* Book pages */}
                  <path d="M70 70 L70 130" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M90 70 L90 130" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M110 70 L110 130" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M130 70 L130 130" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" strokeLinecap="round"/>
                  
                  {/* Graduation cap on top */}
                  <path d="M65 50 L135 50" stroke="url(#gradStroke)" strokeWidth="3" strokeLinecap="round"/>
                  <path d="M75 40 Q100 25 125 40" stroke="url(#gradStroke)" strokeWidth="3" strokeLinecap="round" fill="none"/>
                  <circle cx="100" cy="25" r="8" fill="url(#gradTassel)"/>
                  <path d="M100 33 L105 45" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round"/>
                  
                  {/* Sparkles */}
                  <circle cx="35" cy="80" r="3" fill="#FBBF24" opacity="0.8">
                    <animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite"/>
                  </circle>
                  <circle cx="170" cy="120" r="4" fill="#14B8A6" opacity="0.8">
                    <animate attributeName="opacity" values="0.8;1;0.8" dur="2.5s" repeatCount="indefinite"/>
                  </circle>
                  <circle cx="40" cy="150" r="2" fill="#4F46E5" opacity="0.8">
                    <animate attributeName="opacity" values="0.8;1;0.8" dur="1.5s" repeatCount="indefinite"/>
                  </circle>
                  <circle cx="165" cy="60" r="3" fill="#FBBF24" opacity="0.8">
                    <animate attributeName="opacity" values="0.8;1;0.8" dur="3s" repeatCount="indefinite"/>
                  </circle>

                  <defs>
                    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#4F46E5"/>
                      <stop offset="100%" stopColor="#14B8A6"/>
                    </linearGradient>
                    <linearGradient id="grad2" x1="100%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#14B8A6"/>
                      <stop offset="100%" stopColor="#4F46E5"/>
                    </linearGradient>
                    <linearGradient id="gradBook" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#1E293B"/>
                      <stop offset="100%" stopColor="#0F172A"/>
                    </linearGradient>
                    <linearGradient id="gradStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#4F46E5"/>
                      <stop offset="50%" stopColor="#14B8A6"/>
                      <stop offset="100%" stopColor="#FBBF24"/>
                    </linearGradient>
                    <linearGradient id="gradTassel" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FBBF24"/>
                      <stop offset="100%" stopColor="#F59E0B"/>
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;