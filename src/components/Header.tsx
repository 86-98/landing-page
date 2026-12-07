interface HeaderProps {
  onAddProject: () => void;
}

export function Header({ onAddProject }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-[#FAFAFA]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-3.5 sm:px-8">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-[#111318] whitespace-nowrap shrink-0"
        >
          Project Index
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525866]"
        >
          <a
            href="#projects"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#111318] hover:underline hover:underline-offset-4 transition-colors duration-150"
          >
            Projects
          </a>
          <a
            href="#overview"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#111318] hover:underline hover:underline-offset-4 transition-colors duration-150"
          >
            Quick Links
          </a>
          <a
            href="#export"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#111318] hover:underline hover:underline-offset-4 transition-colors duration-150"
          >
            Single HTML
          </a>
          <a
            href="#about"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#111318] hover:underline hover:underline-offset-4 transition-colors duration-150"
          >
            About
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onAddProject}
            className="min-h-[40px] rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#1D4ED8] transition-colors duration-150 cursor-pointer"
          >
            Add Project
          </button>
        </div>
      </div>
    </header>
  );
}
