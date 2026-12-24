export default function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      <p className="muted-text" style={{ maxWidth: '48ch', margin: '0.4rem auto 1rem' }}>
        {description}
      </p>
      {action || null}
    </div>
  );
}
