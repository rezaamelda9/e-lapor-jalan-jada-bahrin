import { Camera } from 'lucide-react';
import { useState } from 'react';

interface ReportPhotoProps {
  photoUrl?: string;
  alt: string;
  className?: string;
  compact?: boolean;
}

export function ReportPhoto({
  photoUrl,
  alt,
  className = 'h-48 w-full',
  compact = false,
}: ReportPhotoProps) {
  const [hasError, setHasError] = useState(false);

  if (!photoUrl || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-2 text-center text-slate-500 ${className}`}
      >
        <Camera
          className={compact ? 'h-5 w-5 text-slate-400' : 'h-7 w-7 text-slate-400'}
          aria-hidden="true"
        />
        <span
          className={
            compact
              ? 'text-[10px] leading-tight font-medium text-slate-500'
              : 'text-xs font-medium text-slate-500'
          }
        >
          Foto belum dilampirkan
        </span>
      </div>
    );
  }

  return (
    <img
      src={photoUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`rounded-xl border border-slate-200 object-cover ${className}`}
    />
  );
}
