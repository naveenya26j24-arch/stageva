import { Link } from 'react-router-dom';

const variantClassMap = {
  filled: 'md-btn-filled',
  primary: 'md-btn-filled',
  tonal: 'md-btn-tonal',
  outlined: 'md-btn-outlined',
  secondary: 'md-btn-outlined',
  elevated: 'md-btn-elevated',
  text: 'md-btn-text',
  ghost: 'md-btn-text',
  danger: 'md-btn-danger',
};

const sizeClassMap = {
  sm: 'md-btn-sm',
  md: '',
  lg: 'md-btn-lg',
};

/**
 * Reusable Material Design 3 Button component.
 * Renders a native <button> or React Router <Link> when `to` is provided.
 */
export default function Button({
  children,
  variant = 'filled',
  size = 'md',
  iconOnly = false,
  to,
  type = 'button',
  className = '',
  ...props
}) {
  const classes = [
    'md-btn',
    variantClassMap[variant] || 'md-btn-filled',
    sizeClassMap[size] || '',
    iconOnly ? 'md-btn-icon' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
