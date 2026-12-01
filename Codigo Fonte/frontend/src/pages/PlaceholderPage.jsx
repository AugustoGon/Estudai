function PlaceholderPage({ title, description, icon, route }) {
  return (
    <section className="placeholder-page" aria-labelledby="placeholder-title">
      <div className="container">
        <div className="placeholder-content">
          <div className="placeholder-icon" aria-hidden="true">
            {icon}
          </div>
          <h2 id="placeholder-title">{title}</h2>
          <p>{description}</p>
          <a href={route} className="btn btn-primary btn-lg">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-2" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7"></path>
            </svg>
            Acessar {title}
          </a>
        </div>
      </div>
    </section>
  );
}

export default PlaceholderPage;