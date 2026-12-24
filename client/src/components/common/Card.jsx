const variantMap = {
  default: 'md-card',
  elevated: 'md-card md-card-elevated',
  filled: 'md-card md-card-filled',
  outlined: 'md-card md-card-outlined',
};

/**
 * Reusable Material Design 3 Card container with optional folk accent strip.
 */
export default function Card({
  as: Component = 'div',
  variant = 'default',
  interactive = false,
  accentColor,
  className = '',
  children,
  ...props
}) {
  const classes = [
    variantMap[variant] || 'md-card',
    interactive ? 'card-interactive' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={classes} {...props}>
      {accentColor ? (
        <div className="card-accent-strip" style={{ backgroundColor: accentColor }} />
      ) : null}
      {children}
    </Component>
  );
}
