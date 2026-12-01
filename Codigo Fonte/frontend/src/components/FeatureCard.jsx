function FeatureCard({ icon, title, description }) {
  return (
    <article className="feature-card hover-shadow transition-all">
      <div className="feature-icon" aria-hidden="true">
        {icon}
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}

export default FeatureCard;