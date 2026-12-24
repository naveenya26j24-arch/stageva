/**
 * Custom Indian folk-culture SVG icon set crafted to complement Lucide icons.
 * Uses currentColor and clean 1.8px stroke geometry for crisp light/dark rendering.
 */
export default function FolkIcon({ name = 'mandala', size = 20, className = '' }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': true,
  };

  switch (name) {
    case 'diya':
      return (
        <svg {...common}>
          <path d="M12 3c1.6 2 2.4 3.4 2.4 4.8a2.4 2.4 0 1 1-4.8 0C9.6 6.4 10.4 5 12 3z" />
          <path d="M4 13c0 4.2 3.6 7 8 7s8-2.8 8-7c-2.8 1.2-5.4 1.6-8 1.6S6.8 14.2 4 13z" />
          <path d="M8.5 20h7" />
        </svg>
      );

    case 'dhol':
      return (
        <svg {...common}>
          <ellipse cx="7" cy="12" rx="2.5" ry="5.5" />
          <ellipse cx="17" cy="12" rx="2.5" ry="5.5" />
          <path d="M7 6.5h10" />
          <path d="M7 17.5h10" />
          <path d="M9.5 7.5 14.5 16.5" />
          <path d="M14.5 7.5 9.5 16.5" />
        </svg>
      );

    case 'mask':
      return (
        <svg {...common}>
          <path d="M12 3 15 6l3-1-1 4a6 6 0 0 1-10 0L6 5l3 1 3-3z" />
          <path d="M6.5 11.5c0 4.5 2.5 8.5 5.5 8.5s5.5-4 5.5-8.5" />
          <path d="M9.2 12.5h1.6" />
          <path d="M13.2 12.5h1.6" />
          <path d="M10 16.2c1.2.8 2.8.8 4 0" />
        </svg>
      );

    case 'ghungroo':
      return (
        <svg {...common}>
          <path d="M4 9c3.5-2.5 12.5-2.5 16 0" />
          <circle cx="7" cy="14" r="2.2" />
          <circle cx="12" cy="15.5" r="2.3" />
          <circle cx="17" cy="14" r="2.2" />
          <path d="M7 9v2.8M12 8.5v4.7M17 9v2.8" />
        </svg>
      );

    case 'lotus':
      return (
        <svg {...common}>
          <path d="M12 4c2.4 2.8 3 6.2 0 10-3-3.8-2.4-7.2 0-10z" />
          <path d="M12 14c-3.8-.6-6.8-3-7.8-6.5 3.3.3 6 2 7.8 6.5z" />
          <path d="M12 14c3.8-.6 6.8-3 7.8-6.5-3.3.3-6 2-7.8 6.5z" />
          <path d="M4 17.5c2.6-1 5.3-1.5 8-1.5s5.4.5 8 1.5" />
        </svg>
      );

    case 'stage':
      return (
        <svg {...common}>
          <path d="M4 6h16" />
          <path d="M5 6c1.5 4 1.5 7 0 11" />
          <path d="M19 6c-1.5 4-1.5 7 0 11" />
          <path d="M3 19h18" />
          <path d="M8.5 6c1 2 2.2 3 3.5 3s2.5-1 3.5-3" />
        </svg>
      );

    case 'mandala':
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="2.5" />
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 3.5v2.5M12 18v2.5M3.5 12H6M18 12h2.5" />
          <path d="M6 6l1.8 1.8M16.2 16.2 18 18M18 6l-1.8 1.8M7.8 16.2 6 18" />
        </svg>
      );
  }
}
