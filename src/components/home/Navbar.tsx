import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, FileText, LogIn, Moon, Sun, User } from 'lucide-react';
import { HOME_COPY, HOME_NAV_LINKS } from './homeData';

interface NavbarProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  authUser: { id: string; name: string; email: string } | null;
  hasResumes: boolean;
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenBuilder: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Navbar({
  darkMode,
  onToggleDarkMode,
  authUser,
  hasResumes,
  onOpenAuth,
  onLogout,
  onOpenBuilder,
  onNavigateSection,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('templates');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ids = HOME_NAV_LINKS.map((l) => l.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/60 bg-white/75 py-1 shadow-[0_8px_30px_-14px_rgba(79,70,229,0.18)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/80'
          : 'border-b border-white/40 bg-white/55 py-2 backdrop-blur-lg dark:border-white/10 dark:bg-slate-950/60'
      }`}
    >
      <div
        className={`mx-auto flex max-w-app items-center justify-between px-4 transition-all duration-300 sm:px-8 ${
          scrolled ? 'h-12' : 'h-14'
        }`}
      >
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2.5 rounded-xl px-1.5 py-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-[0_6px_16px_-4px_rgba(99,102,241,0.55)]">
            <FileText size={16} strokeWidth={1.75} />
          </span>
          <span className="font-display text-[16px] font-bold tracking-tight text-slate-900 dark:text-white">
            {HOME_COPY.brand}
          </span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 rounded-full border border-white/70 bg-white/50 px-2 py-1 backdrop-blur-md dark:border-white/10 dark:bg-white/5 md:flex"
        >
          {HOME_NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection(link.id);
                }}
                className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 ${
                  isActive
                    ? 'text-indigo-700 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="home-nav-underline"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-x-3 bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600"
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? HOME_COPY.common.lightMode : HOME_COPY.common.darkMode}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/70 bg-white/60 text-slate-700 backdrop-blur-md transition-colors hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
          >
            {darkMode ? <Sun size={16} strokeWidth={1.75} /> : <Moon size={16} strokeWidth={1.75} />}
          </button>

          {authUser ? (
            <button
              type="button"
              onClick={onLogout}
              title={HOME_COPY.toolbar.signedInAs(authUser.email)}
              className="hidden h-9 items-center gap-1.5 rounded-xl border border-white/70 bg-white/60 px-3 text-[13px] font-medium text-slate-700 backdrop-blur-md transition-colors hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 sm:inline-flex cursor-pointer"
            >
              <User size={14} strokeWidth={1.75} className="text-teal-500" />
              {authUser.name.split(' ')[0]}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/70 bg-white/60 px-3 text-[13px] font-medium text-slate-700 backdrop-blur-md transition-colors hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
            >
              <LogIn size={14} strokeWidth={1.75} />
              {HOME_COPY.common.signIn}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenBuilder}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-3.5 text-[13px] font-semibold text-white shadow-[0_8px_22px_-6px_rgba(99,102,241,0.55)] transition-transform hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 cursor-pointer"
          >
            {hasResumes ? HOME_COPY.nav.openBuilder : HOME_COPY.nav.startBuilding}
            <ArrowRight size={14} strokeWidth={1.85} />
          </button>
        </div>
      </div>
    </header>
  );
}
