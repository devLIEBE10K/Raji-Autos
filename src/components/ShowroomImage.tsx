import { useState } from 'react';
import { Car } from 'lucide-react';

interface ShowroomImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

export function ShowroomImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
  priority = false,
}: ShowroomImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${aspectClass} w-full bg-gradient-to-br from-[#111114] via-[#1C1C21] to-[#09090B] flex flex-col items-center justify-center p-6 text-center select-none`}
        role="img"
        aria-label={alt}
      >
        <Car className="w-8 h-8 text-[#B6FF2E]/70 mb-2 stroke-[1.5]" />
        <span className="text-xs tracking-wider uppercase text-zinc-400 font-medium line-clamp-1">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full overflow-hidden bg-[#111114]`}>
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    </div>
  );
}
