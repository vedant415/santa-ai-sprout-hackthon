import { useState } from 'react';
import { Gift } from 'lucide-react';

interface PortraitAvatarProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  className?: string;
}

export function PortraitAvatar({
  src,
  alt,
  fallbackLabel,
  className = '',
}: PortraitAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0e3224] via-[#092218] to-[#1a1a12] text-[#f0cf7b] ${className}`}
        aria-label={alt}
      >
        <Gift className="h-6 w-6 opacity-80" />
        <span className="mt-1 text-xs font-medium tracking-wide opacity-80">
          {fallbackLabel}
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
      className={`object-cover ${className}`}
    />
  );
}
