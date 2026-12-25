import './Card.css';

export function Card({ children, className = '', interactive = false, accentColor }) {
  return (
    <article
      className={`card ${interactive ? 'card--interactive' : ''} ${className}`.trim()}
      style={accentColor ? { '--card-accent': accentColor } : undefined}
    >
      {children}
    </article>
  );
}
