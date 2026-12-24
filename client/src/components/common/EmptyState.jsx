import { EmptyStateIllustration } from './FolkIllustrations';

export default function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state anim-enter">
      <EmptyStateIllustration />
      <h3>{title}</h3>
      <p className="muted-text" style={{ maxWidth: '48ch', margin: '0.4rem auto 1.15rem' }}>
        {description}
      </p>
      {action || null}
    </div>
  );
}
