export default function Badge({ children, variant = 'default', className = '' }) {
  const variantClass = variant !== 'default' ? `badge-${variant}` : '';
  return <span className={`badge ${variantClass} ${className}`.trim()}>{children}</span>;
}
