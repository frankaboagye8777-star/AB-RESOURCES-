interface BrandLogoProps {
  variant?: 'compact' | 'full';
  theme?: 'light' | 'dark';
  className?: string;
}

/**
 * Geometric monogram emblem matching AB RESOURCES' official palette:
 * Royal Blue (#063B9E), Deep Navy (#061B55), Gold (#F5B900), White (#FFFFFF).
 */
export function BrandLogo({ variant = 'compact', theme = 'light', className = '' }: BrandLogoProps) {
  const isDark = theme === 'dark';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width={variant === 'compact' ? 32 : 44}
        height={variant === 'compact' ? 32 : 44}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="48"
          height="48"
          rx="8"
          fill={isDark ? '#063B9E' : '#061B55'}
        />
        {/* Architectural roofline chevron in gold */}
        <path
          d="M9 21L24 9L39 21"
          stroke="#F5B900"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Monogram pillars representing A + B */}
        <path
          d="M15 36L21.5 21L25.5 36M17.2 31.2H24.2"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M28.5 22.5H32.5C34.4 22.5 35.8 23.6 35.8 25.3C35.8 26.8 34.8 27.8 33.4 28.1C35.1 28.4 36.2 29.6 36.2 31.4C36.2 33.6 34.6 35 32.3 35H28.5V22.5Z"
          stroke="#F5B900"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>

      {variant === 'compact' ? (
        <span
          className={`text-lg font-extrabold tracking-tight leading-none font-display ${
            isDark ? 'text-white' : 'text-[#061B55]'
          }`}
        >
          AB <span className={isDark ? 'text-[#F5B900]' : 'text-[#063B9E]'}>RESOURCES</span>
        </span>
      ) : (
        <span className="flex flex-col text-left leading-tight">
          <span
            className={`text-xl font-extrabold tracking-tight font-display ${
              isDark ? 'text-white' : 'text-[#061B55]'
            }`}
          >
            AB <span className={isDark ? 'text-[#F5B900]' : 'text-[#063B9E]'}>RESOURCES</span>
          </span>
          <span className={`text-xs font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Real Estate &amp; Property Management
          </span>
        </span>
      )}
    </span>
  );
}
