import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import type { ProjectItem } from '../types/project';
import { formatDisplayUrl, formatIndexNumber } from '../utils/projects';

interface QuickLinkIndexProps {
  projects: readonly ProjectItem[];
  onEdit: (project: ProjectItem) => void;
}

export function QuickLinkIndex({ projects, onEdit }: QuickLinkIndexProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (project: ProjectItem) => {
    try {
      await navigator.clipboard.writeText(project.url);
      setCopiedId(project.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === project.id ? null : current));
      }, 1800);
    } catch {
      // Fallback when clipboard permission is unavailable
      setCopiedId(null);
    }
  };

  return (
    <section
      id="overview"
      aria-labelledby="quick-links-heading"
      className="scroll-mt-20 mx-auto max-w-[1200px] px-6 py-16 sm:px-8 sm:py-20"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-[#525866]">Quick Reference</p>
          <h2
            id="quick-links-heading"
            className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#111318]"
          >
            All Project Links
          </h2>
        </div>
        <p className="text-sm text-[#525866] font-mono tabular-nums">
          {projects.length} {projects.length === 1 ? 'entry' : 'entries'} indexed
        </p>
      </div>

      <div className="mt-8 border-t border-[#E5E7EB]">
        {projects.map((project, index) => {
          const isCopied = copiedId === project.id;
          return (
            <div
              key={project.id}
              className="flex flex-col gap-4 border-b border-[#E5E7EB] py-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8"
            >
              <div className="flex min-w-0 items-baseline gap-4">
                <span className="font-mono text-xs text-[#6B7280] tabular-nums shrink-0">
                  {formatIndexNumber(index)}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <h3 className="font-display text-lg font-semibold text-[#111318]">
                      {project.title}
                    </h3>
                    <span aria-hidden="true" className="text-xs text-[#9CA3AF]">
                      ·
                    </span>
                    <span className="text-xs text-[#525866]">
                      {project.category}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-[#525866]">
                    {project.purpose}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pl-8 lg:pl-0 shrink-0">
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-[#2563EB] hover:text-[#1D4ED8] hover:underline underline-offset-4 transition-colors duration-150"
                >
                  <span className="max-w-[240px] truncate">
                    {formatDisplayUrl(project.url)}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(project)}
                  aria-label={`Copy link for ${project.title}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#111318] whitespace-nowrap shrink-0 hover:bg-[#F3F4F6] transition-colors duration-150 cursor-pointer"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#525866]" aria-hidden="true" />
                      <span>Copy URL</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onEdit(project)}
                  aria-label={`Edit ${project.title}`}
                  className="inline-flex min-h-[40px] items-center rounded-lg px-3 py-1.5 text-xs font-medium text-[#525866] whitespace-nowrap shrink-0 hover:bg-[#F3F4F6] hover:text-[#111318] transition-colors duration-150 cursor-pointer"
                >
                  Edit Link
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
