import FolkIcon from './FolkIcon';

export default function StatCard({ label, value, icon: Icon, folkIcon }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
      {folkIcon ? (
        <div className="stat-icon" aria-hidden="true">
          <FolkIcon name={folkIcon} size={22} />
        </div>
      ) : Icon ? (
        <div className="stat-icon" aria-hidden="true">
          <Icon size={20} />
        </div>
      ) : null}
    </div>
  );
}
