import Hero from '../components/Hero';
import FeatureCard from '../components/FeatureCard';
import StepCard from '../components/StepCard';

function HomePage() {
  const features = [
    {
      title: 'Estudantes',
      description: 'Cadastre e gerencie perfis acadêmicos com curso, semestre e informações de contato.',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
      ),
    },
    {
      title: 'Disciplinas',
      description: 'Organize matérias por semestre, acompanhe cargas horárias, professores e pré-requisitos.',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2"></rect>
          <path d="M3 9h18"></path>
          <path d="M9 4v16"></path>
        </svg>
      ),
    },
    {
      title: 'Tarefas acadêmicas',
      description: 'Crie, categorize e acompanhe entregas com prazos, prioridades e status de conclusão.',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 11l3 3L22 4"></path>
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
        </svg>
      ),
    },
    {
      title: 'Monitorias',
      description: 'Divulgue e encontre monitorias por disciplina, com filtros de horário, local e modalidade.',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
          <circle cx="9" cy="7" r="4"></circle>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
        </svg>
      ),
    },
  ];

  const steps = [
    {
      number: 1,
      title: 'Crie seu perfil',
      description: 'Cadastre-se como estudante, informe seu curso e semestre. Leva menos de 2 minutos.',
    },
    {
      number: 2,
      title: 'Organize suas matérias',
      description: 'Adicione disciplinas, cadastre tarefas com prazos e acompanhe tudo em um painel único.',
    },
    {
      number: 3,
      title: 'Encontre ajuda',
      description: 'Descubra monitorias disponíveis, agende horários e conecte-se com monitores da sua área.',
    },
  ];

  return (
    <main>
      <Hero />

      {/* Features Section */}
      <section id="funcionalidades" className="features-section" aria-labelledby="features-title">
        <div className="container">
          <header className="text-center mb-5">
            <h2 id="features-title" className="section-title">
              O que você encontra no Estudaí
            </h2>
            <p className="section-subtitle mx-auto">
              Ferramentas pensadas para a rotina acadêmica real, sem complexidade desnecessária.
            </p>
          </header>

          <div className="row g-4">
            {features.map((feature, index) => (
              <div key={index} className="col-12 col-md-6 col-lg-3">
                <FeatureCard
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.description}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="como-funciona" className="how-section" aria-labelledby="how-title">
        <div className="container">
          <header className="text-center mb-5">
            <h2 id="how-title" className="section-title">
              Como funciona
            </h2>
            <p className="section-subtitle mx-auto">
              Três passos simples para organizar sua vida acadêmica.
            </p>
          </header>

          <div className="row g-4">
            {steps.map((step, index) => (
              <div key={index} className="col-12 col-md-4">
                <StepCard
                  number={step.number}
                  title={step.title}
                  description={step.description}
                />
              </div>
            ))}
            {/* Connector lines between steps on desktop */}
            <div className="d-none d-md-flex col-12" aria-hidden="true">
              <div className="step-connector" style={{ left: '16.66%', right: '66.66%' }}></div>
              <div className="step-connector" style={{ left: '50%', right: '33.33%' }}></div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default HomePage;