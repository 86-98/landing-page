import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, Download, RotateCcw, Search, X } from 'lucide-react';
import { Header } from './components/Header';
import { ProjectCard } from './components/ProjectCard';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ProjectFormModal } from './components/ProjectFormModal';
import { QuickLinkIndex } from './components/QuickLinkIndex';
import type {
  ProjectCategory,
  ProjectFormInput,
  ProjectItem,
} from './types/project';
import {
  DEFAULT_PROJECTS,
  HERO_IMAGE_URL,
  PROJECT_CATEGORIES,
  STORAGE_KEY,
  createProjectItem,
  filterProjects,
  formatIndexNumber,
  generateStandaloneHtml,
} from './utils/projects';

type FilterOption = 'All' | ProjectCategory;

function loadStoredProjects(): ProjectItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROJECTS;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_PROJECTS;
    }
    return parsed as ProjectItem[];
  } catch {
    return DEFAULT_PROJECTS;
  }
}

export default function App() {
  const [projects, setProjects] = useState<ProjectItem[]>(loadStoredProjects);
  const [selectedCategory, setSelectedCategory] = useState<FilterOption>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // Ignore storage quota issues cleanly
    }
  }, [projects]);

  const filteredProjects = useMemo(
    () => filterProjects(projects, selectedCategory, searchQuery),
    [projects, selectedCategory, searchQuery]
  );

  const activeProjectIndex = useMemo(
    () => projects.findIndex((item) => item.id === activeProjectId),
    [projects, activeProjectId]
  );

  const activeProject =
    activeProjectIndex >= 0 ? projects[activeProjectIndex] : null;

  const filterTabs: FilterOption[] = useMemo(() => {
    const usedOther = projects.some((p) => p.category === 'Other');
    const base: FilterOption[] = ['All', 'Innovation', 'People', 'Learning'];
    return usedOther ? [...base, 'Other'] : base;
  }, [projects]);

  const handleOpenAddModal = () => {
    setEditingProject(null);
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (project: ProjectItem) => {
    setActiveProjectId(null);
    setEditingProject(project);
    setIsFormOpen(true);
  };

  const handleSaveProject = (
    input: ProjectFormInput,
    normalizedUrl: string,
    existingId?: string
  ) => {
    if (existingId) {
      setProjects((prev) =>
        prev.map((item) => {
          if (item.id !== existingId) return item;
          const updated = createProjectItem(input, normalizedUrl, existingId);
          return {
            ...updated,
            imageUrl: item.imageUrl,
            highlights:
              input.highlightsText && input.highlightsText.trim()
                ? updated.highlights
                : item.highlights,
          };
        })
      );
      return;
    }

    const newItem = createProjectItem(input, normalizedUrl);
    setProjects((prev) => [...prev, newItem]);
  };

  const handleDeleteProject = (projectId: string) => {
    setProjects((prev) => prev.filter((item) => item.id !== projectId));
    setActiveProjectId(null);
  };

  const handleResetDefaults = () => {
    setProjects(DEFAULT_PROJECTS);
    setSelectedCategory('All');
    setSearchQuery('');
  };

  const handleClearFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  const handleExportHtml = () => {
    const htmlContent = generateStandaloneHtml(projects);
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = 'project-index.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(downloadUrl);

    setExportNotice('Standalone project-index.html downloaded.');
    window.setTimeout(() => setExportNotice(null), 3200);
  };

  const distinctCategoriesCount = useMemo(() => {
    const present = new Set(projects.map((p) => p.category));
    return PROJECT_CATEGORIES.filter((c) => present.has(c)).length;
  }, [projects]);

  return (
    <div id="top" className="min-h-screen bg-[#FAFAFA] text-[#111318]">
      <Header onAddProject={handleOpenAddModal} />

      <main>
        {/* Split-Screen Editorial Hero */}
        <section className="mx-auto max-w-[1200px] px-6 pt-12 pb-12 sm:px-8 lg:pt-16 lg:pb-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-[#525866]">
                Curated Platform Directory
              </p>

              <h1 className="mt-3 max-w-[15ch] font-display text-[clamp(2.35rem,4.2vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-[#111318] [text-wrap:balance]">
                One home for every platform we build.
              </h1>

              <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#525866]">
                Navigate directly to our platforms for public innovation,
                identifying people for different purposes, and self-paced
                learning—all from one fast, maintainable page.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#projects"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#1D4ED8] transition-colors duration-150"
                >
                  <span>Browse Platforms</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={handleExportHtml}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-5 py-2.5 text-sm font-medium text-[#111318] whitespace-nowrap shrink-0 hover:bg-[#F3F4F6] transition-colors duration-150 cursor-pointer"
                >
                  <Download className="h-4 w-4 text-[#525866]" aria-hidden="true" />
                  <span>Export Single HTML</span>
                </button>
              </div>

              {exportNotice && (
                <p
                  role="status"
                  className="mt-3 text-xs font-medium text-[#15803D]"
                >
                  {exportNotice}
                </p>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F1F3F5]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMAGE_URL}
                    alt="Sunlit architectural studio and research library symbolizing open collaboration and learning"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[280px] items-end bg-gradient-to-br from-[#F3F5F8] to-[#E5EBF3] p-8">
                    <p className="font-display text-xl font-semibold text-[#111318]">
                      Innovation · People · Learning
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full-width summary strip below the hero split */}
          <div className="mt-12 grid grid-cols-2 gap-6 border-y border-[#E5E7EB] py-6 sm:grid-cols-4">
            <div>
              <p className="text-xs text-[#525866]">Listed Platforms</p>
              <p
                data-testid="total-projects-count"
                className="mt-1 font-display text-2xl font-semibold text-[#111318] tabular-nums"
              >
                {projects.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#525866]">Focus Areas</p>
              <p className="mt-1 font-display text-2xl font-semibold text-[#111318] tabular-nums">
                {distinctCategoriesCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#525866]">Core Pillars</p>
              <p className="mt-1 text-sm font-medium text-[#111318]">
                Innovation · People · Learning
              </p>
            </div>
            <div>
              <p className="text-xs text-[#525866]">Format</p>
              <p className="mt-1 text-sm font-medium text-[#111318]">
                Single-Page Web & HTML Export
              </p>
            </div>
          </div>
        </section>

        {/* Main Projects Directory Grid */}
        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="scroll-mt-20 mx-auto max-w-[1200px] px-6 py-12 sm:px-8 sm:py-16"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm text-[#525866]">Featured Directory</p>
              <h2
                id="projects-heading"
                className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#111318]"
              >
                Explore Platforms
              </h2>
            </div>

            {/* Interactive filter tabs + search toolbar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div
                role="tablist"
                aria-label="Filter projects by category"
                className="inline-flex items-center gap-1 rounded-lg bg-[#EFEFEF] p-1 overflow-x-auto"
              >
                {filterTabs.map((tab) => {
                  const isActive = selectedCategory === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(tab)}
                      className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#111318] shadow-xs'
                          : 'text-[#525866] hover:text-[#111318]'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>

              <div className="relative sm:w-64">
                <label htmlFor="project-search" className="sr-only">
                  Search projects
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                  aria-hidden="true"
                />
                <input
                  id="project-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search platforms..."
                  className="min-h-[42px] w-full rounded-lg border border-[#E5E7EB] bg-white pr-9 pl-10 text-sm text-[#111318] placeholder:text-[#9CA3AF] focus:border-[#2563EB] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111318] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs text-[#525866] font-mono tabular-nums">
            Showing {filteredProjects.length} of {projects.length}{' '}
            {projects.length === 1 ? 'platform' : 'platforms'}
          </p>

          {filteredProjects.length > 0 ? (
            <div
              data-testid="projects-grid"
              className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {filteredProjects.map((project) => {
                const overallIndex = projects.findIndex(
                  (item) => item.id === project.id
                );
                return (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    indexLabel={formatIndexNumber(
                      overallIndex >= 0 ? overallIndex : 0
                    )}
                    onInspect={(item) => setActiveProjectId(item.id)}
                  />
                );
              })}
            </div>
          ) : (
            <div
              data-testid="empty-projects-state"
              className="mt-8 rounded-2xl border border-[#E5E7EB] bg-white px-6 py-14 text-center"
            >
              <h3 className="font-display text-xl font-semibold text-[#111318]">
                No matching platforms found
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#525866]">
                No projects match your current category or search query. Clear
                your filters or add a new project link to the directory.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="min-h-[42px] rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer"
                >
                  Clear Filters
                </button>
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="min-h-[42px] rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#111318] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
                >
                  Add Project
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Compact Quick Links Directory */}
        <QuickLinkIndex projects={projects} onEdit={handleOpenEditModal} />

        {/* Portable Single-HTML Export Band */}
        <section
          id="export"
          aria-labelledby="export-heading"
          className="scroll-mt-20 mx-auto max-w-[1200px] px-6 py-12 sm:px-8 sm:py-16"
        >
          <div className="flex flex-col gap-6 rounded-2xl border border-[#E5E7EB] bg-white p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#525866]">
                Portable Single File
              </p>
              <h2
                id="export-heading"
                className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#111318]"
              >
                Take this directory anywhere as one HTML page.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#525866]">
                Update your links or add future projects above, then download a
                clean, self-contained{' '}
                <span className="font-mono text-xs text-[#111318] whitespace-nowrap">
                  project-index.html
                </span>{' '}
                file ready to open offline or upload directly to any static host.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleExportHtml}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#1D4ED8] transition-colors duration-150 cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download HTML Page</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer
        id="about"
        className="mt-8 border-t border-[#E5E7EB] bg-white"
      >
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#525866]">
            <span className="font-display font-semibold text-[#111318]">
              Project Index
            </span>
            <span aria-hidden="true">·</span>
            <span>Public Innovation, People Discovery &amp; Learning</span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[#525866]">
            <a href="#projects" className="hover:text-[#111318] transition-colors">
              Projects
            </a>
            <a href="#overview" className="hover:text-[#111318] transition-colors">
              Quick Links
            </a>
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 text-[#525866] hover:text-[#111318] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </div>
      </footer>

      <ProjectDetailModal
        project={activeProject}
        indexLabel={
          activeProjectIndex >= 0
            ? formatIndexNumber(activeProjectIndex)
            : '01'
        }
        onClose={() => setActiveProjectId(null)}
        onEdit={handleOpenEditModal}
        onDelete={handleDeleteProject}
      />

      <ProjectFormModal
        isOpen={isFormOpen}
        editingProject={editingProject}
        onClose={() => {
          setIsFormOpen(false);
          setEditingProject(null);
        }}
        onSave={handleSaveProject}
      />
    </div>
  );
}
