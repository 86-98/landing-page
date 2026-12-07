import { ArrowUpRight } from 'lucide-react';
import type { ProjectItem } from '../types/project';
import { formatDisplayUrl } from '../utils/projects';
import { ProjectVisual } from './ProjectVisual';

interface ProjectCardProps {
  project: ProjectItem;
  indexLabel: string;
  onInspect: (project: ProjectItem) => void;
}

export function ProjectCard({
  project,
  indexLabel,
  onInspect,
}: ProjectCardProps) {
  return (
    <article
      data-testid={`project-card-${project.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white transition-colors duration-150 hover:border-[#CBD5E1]"
    >
      <ProjectVisual
        imageUrl={project.imageUrl}
        title={project.title}
        category={project.category}
        indexLabel={indexLabel}
        aspectClass="aspect-[4/3]"
      />

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-2 text-xs text-[#525866] font-mono tabular-nums">
          <span>{indexLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-sans">{project.category}</span>
        </div>

        <h3 className="mt-2.5 font-display text-2xl font-semibold tracking-tight text-[#111318]">
          {project.title}
        </h3>

        <p className="mt-1.5 text-[15px] font-medium leading-snug text-[#1F2430]">
          {project.purpose}
        </p>

        <p className="mt-3 flex-1 text-sm leading-relaxed text-[#525866]">
          {project.description}
        </p>

        <div className="mt-6 border-t border-[#E5E7EB] pt-4">
          <p className="truncate font-mono text-xs text-[#6B7280]" title={project.url}>
            {formatDisplayUrl(project.url)}
          </p>

          <div className="mt-3 flex items-center justify-between gap-3">
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit ${project.title} platform`}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#1D4ED8] transition-colors duration-150"
            >
              <span>Open Platform</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => onInspect(project)}
              aria-label={`View details for ${project.title}`}
              className="inline-flex min-h-[40px] items-center rounded-lg px-3.5 py-2 text-sm font-medium text-[#111318] whitespace-nowrap shrink-0 hover:bg-[#F3F4F6] transition-colors duration-150 cursor-pointer"
            >
              Details
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
