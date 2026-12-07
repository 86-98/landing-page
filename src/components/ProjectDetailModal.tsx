import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Pencil, Trash2, X } from 'lucide-react';
import type { ProjectItem } from '../types/project';
import { formatDisplayUrl } from '../utils/projects';
import { ProjectVisual } from './ProjectVisual';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  indexLabel: string;
  onClose: () => void;
  onEdit: (project: ProjectItem) => void;
  onDelete: (projectId: string) => void;
}

export function ProjectDetailModal({
  project,
  indexLabel,
  onClose,
  onEdit,
  onDelete,
}: ProjectDetailModalProps) {
  const [copied, setCopied] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    setCopied(false);
    setConfirmingDelete(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) {
    return null;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(project.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/55 p-4 sm:p-6 backdrop-blur-[2px]"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-detail-title"
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5E7EB] bg-white shadow-xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#111318] border border-[#E5E7EB] hover:bg-[#F3F4F6] transition-colors duration-150 cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <ProjectVisual
          imageUrl={project.imageUrl}
          title={project.title}
          category={project.category}
          indexLabel={indexLabel}
          aspectClass="h-48 sm:h-56"
        />

        <div className="p-6 sm:p-7">
          <div className="flex items-center gap-2 text-xs text-[#525866] font-mono tabular-nums">
            <span>{indexLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-sans">{project.category}</span>
          </div>

          <h2
            id="project-detail-title"
            className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#111318]"
          >
            {project.title}
          </h2>

          <p className="mt-1 text-base font-medium text-[#1F2430]">
            {project.purpose}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-[#525866]">
            {project.description}
          </p>

          <div className="mt-5 grid gap-5 border-t border-[#E5E7EB] pt-5 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold text-[#111318]">
                Designed For
              </h3>
              <p className="mt-1 text-sm text-[#525866] leading-relaxed">
                {project.audience}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#111318]">
                Platform URL
              </h3>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className="truncate font-mono text-xs text-[#525866]"
                  title={project.url}
                >
                  {formatDisplayUrl(project.url)}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label="Copy platform URL"
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#2563EB] hover:bg-[#EFF6FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {project.highlights.length > 0 && (
            <div className="mt-5 border-t border-[#E5E7EB] pt-5">
              <h3 className="text-xs font-semibold text-[#111318]">
                Key Capabilities
              </h3>
              <ul className="mt-2 space-y-1.5 text-sm text-[#525866]">
                {project.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-1 rounded-full bg-[#2563EB] shrink-0"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E7EB] pt-5">
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#1D4ED8] transition-colors duration-150"
            >
              <span>Open Platform</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit(project)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#111318] whitespace-nowrap shrink-0 hover:bg-[#F3F4F6] transition-colors duration-150 cursor-pointer"
              >
                <Pencil className="h-4 w-4 text-[#525866]" aria-hidden="true" />
                <span>Edit</span>
              </button>

              {!confirmingDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  aria-label={`Remove ${project.title}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-[#B91C1C] whitespace-nowrap shrink-0 hover:bg-[#FEF2F2] transition-colors duration-150 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onDelete(project.id)}
                    className="inline-flex min-h-[44px] items-center rounded-lg bg-[#B91C1C] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#991B1B] transition-colors duration-150 cursor-pointer"
                  >
                    Confirm Remove
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium text-[#525866] whitespace-nowrap shrink-0 hover:bg-[#F3F4F6] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
