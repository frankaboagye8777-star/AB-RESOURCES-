import { Building2 } from 'lucide-react';
import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
}

/**
 * Resilient image component enforcing Zero-Broken-Image policy with a clean
 * architectural gradient fallback if an image fails to load.
 */
export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  containerClassName = '',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#061B55] to-[#063B9E] text-white p-6 text-center ${containerClassName || className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 text-[#F5B900] mb-2" strokeWidth={1.6} />
        <span className="text-xs font-medium text-slate-200 max-w-[200px] leading-snug">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
