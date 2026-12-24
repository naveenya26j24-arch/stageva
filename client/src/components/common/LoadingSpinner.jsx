import FolkIcon from './FolkIcon';

export default function LoadingSpinner({ label = 'Loading Stageva...' }) {
  return (
    <div className="spinner-wrap anim-enter" role="status" aria-live="polite">
      <div style={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
        <span className="spinner" aria-hidden="true" />
        <span
          style={{
            position: 'absolute',
            color: 'var(--md-sys-color-primary)',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <FolkIcon name="mandala" size={14} />
        </span>
      </div>
      <span style={{ fontWeight: 500 }}>{label}</span>
    </div>
  );
}
