import { useState } from 'react';
import type { ProjectCategory } from '../types/project';

interface ProjectVisualProps {
  imageUrl?: string;
  title: string;
  category: ProjectCategory;
  indexLabel: string;
  aspectClass?: string;
}

const FALLBACK_ACCENT_SHAPES: Record<ProjectCategory, string> = {
  Innovation: 'M24 96 L96 24 M48 96 L96 48 M24 72 L72 24',
  People: 'M40 60 A20 20 0 1 1 80 60 A20 20 0 1 1 40 60 M72 60 A20 20 0 1 1 112 60',
  Learning: 'M28 32 H100 M28 52 H100 M28 72 H76 M28 92 H88',
  Other: 'M32 32 H96 V96 H32 Z M48 48 H80 V80 H48 Z',
};

export function ProjectVisual({
  imageUrl,
  title,
  category,
  indexLabel,
  aspectClass = 'aspect-[4/3]',
}: ProjectVisualProps) {
  const [hasError, setHasError] = useState(false);
  const showFallback = !imageUrl || hasError;

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#F1F3F5] ${aspectClass}`}
    >
      {!showFallback ? (
        <img
          src={imageUrl}
          alt={`${title} — ${category} platform editorial visual`}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
      ) : (
        <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#F4F6F9] via-[#EEF2F7] to-[#E6ECF5] p-6">
          <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#525866]">
            <span>{indexLabel}</span>
            <span>{category}</span>
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 128 128"
            className="h-24 w-24 text-[#2563EB]/25 self-end"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={FALLBACK_ACCENT_SHAPES[category]} />
          </svg>
          <p className="font-display text-lg font-semibold tracking-tight text-[#111318] truncate">
            {title}
          </p>
        </div>
      )}
    </div>
  );
}
