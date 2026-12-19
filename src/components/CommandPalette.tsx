"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  Search,
  CornerDownLeft,
  User,
  Briefcase,
  GraduationCap,
  Code2,
  FolderGit2,
  Trophy,
  Mail,
  FileText,
  Github,
  Linkedin,
  Moon,
  Sun,
  ArrowUp,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { prefersReducedMotion } from "@/lib/motion";

type Command = {
  id: string;
  label: string;
  hint: string;
  group: "Navigate" | "Links" | "Actions";
  Icon: typeof User;
  run: () => void;
};

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const { theme, setTheme } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
  }, []);

  const goTo = useCallback(
    (hash: string) => {
      close();
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "start",
        });
      }
    },
    [close]
  );

  const openLink = useCallback(
    (href: string) => {
      close();
      window.open(href, "_blank", "noopener,noreferrer");
    },
    [close]
  );

  const commands = useMemo<Command[]>(() => {
    const nav: Command[] = [
      { id: "about", label: "About", hint: "Bio and background", group: "Navigate", Icon: User, run: () => goTo("#about") },
      { id: "experience", label: "Experience", hint: "Work history", group: "Navigate", Icon: Briefcase, run: () => goTo("#experience") },
      { id: "education", label: "Education", hint: "Academic history", group: "Navigate", Icon: GraduationCap, run: () => goTo("#education") },
      { id: "skills", label: "Skills", hint: "Tech stack", group: "Navigate", Icon: Code2, run: () => goTo("#skills") },
      { id: "projects", label: "Projects", hint: "Things I've built", group: "Navigate", Icon: FolderGit2, run: () => goTo("#projects") },
      { id: "achievements", label: "Achievements", hint: "Awards and certifications", group: "Navigate", Icon: Trophy, run: () => goTo("#achievements") },
      { id: "contact", label: "Contact", hint: "Get in touch", group: "Navigate", Icon: Mail, run: () => goTo("#contact") },
    ];

    // Project shortcuts — jump straight to a repo.
    const projects: Command[] = siteConfig.projects
      .filter((p) => p.github)
      .map((p) => ({
        id: `repo-${p.name}`,
        label: p.name,
        hint: p.tech.slice(0, 3).join(" · "),
        group: "Links" as const,
        Icon: FolderGit2,
        run: () => openLink(p.github),
      }));

    const links: Command[] = [
      { id: "resume", label: "Download résumé", hint: "PDF", group: "Links", Icon: FileText, run: () => openLink(siteConfig.resumeUrl) },
      { id: "github", label: "GitHub", hint: "github.com/Pulkit0103", group: "Links", Icon: Github, run: () => openLink(siteConfig.github) },
      { id: "linkedin", label: "LinkedIn", hint: "Connect", group: "Links", Icon: Linkedin, run: () => openLink(siteConfig.linkedin) },
      { id: "email", label: "Send an email", hint: siteConfig.email, group: "Links", Icon: Mail, run: () => { close(); window.location.href = `mailto:${siteConfig.email}`; } },
    ];

    const actions: Command[] = [
      {
        id: "theme",
        label: theme === "dark" ? "Switch to light mode" : "Switch to dark mode",
        hint: "Toggle theme",
        group: "Actions",
        Icon: theme === "dark" ? Sun : Moon,
        run: () => { setTheme(theme === "dark" ? "light" : "dark"); close(); },
      },
      {
        id: "top",
        label: "Back to top",
        hint: "Scroll up",
        group: "Actions",
        Icon: ArrowUp,
        run: () => { close(); window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" }); },
      },
    ];

    return [...nav, ...projects, ...links, ...actions];
  }, [goTo, openLink, close, theme, setTheme]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.hint.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q)
    );
  }, [commands, query]);

  // Open with Cmd/Ctrl+K from anywhere, or when the navbar button asks.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onToggle = () => setOpen((v) => !v);

    window.addEventListener("keydown", onKey);
    window.addEventListener("palette:toggle", onToggle);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("palette:toggle", onToggle);
    };
  }, []);

  // Lock background scroll and focus the input while open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Keep the highlighted row in view.
  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  useEffect(() => setActive(0), [query]);

  if (!open) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      results[active]?.run();
    }
  };

  let lastGroup = "";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-zinc-900/40 dark:bg-black/70 backdrop-blur-sm"
        onClick={close}
      />

      <div
        className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 px-4 border-b border-zinc-200 dark:border-zinc-800">
          <Search size={16} className="text-zinc-400 flex-shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a section, project or link…"
            aria-label="Search commands"
            className="flex-1 bg-transparent py-4 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none"
          />
          <kbd className="hidden sm:block text-[10px] font-medium px-1.5 py-0.5 rounded border border-zinc-300 dark:border-zinc-700 text-zinc-500">
            ESC
          </kbd>
        </div>

        <div ref={listRef} className="max-h-[52vh] overflow-y-auto py-2">
          {results.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-zinc-500">
              No matches for &ldquo;{query}&rdquo;
            </p>
          )}

          {results.map((cmd, i) => {
            const showGroup = cmd.group !== lastGroup;
            lastGroup = cmd.group;
            return (
              <div key={cmd.id}>
                {showGroup && (
                  <p className="px-4 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                    {cmd.group}
                  </p>
                )}
                <button
                  data-index={i}
                  onClick={cmd.run}
                  onMouseMove={() => setActive(i)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                    i === active
                      ? "bg-blue-500/10 text-zinc-900 dark:text-white"
                      : "text-zinc-600 dark:text-zinc-400"
                  }`}
                >
                  <cmd.Icon
                    size={15}
                    className={i === active ? "text-blue-400" : "text-zinc-400"}
                  />
                  <span className="flex-1 text-sm font-medium truncate">{cmd.label}</span>
                  <span className="text-xs text-zinc-400 truncate max-w-[40%] hidden sm:block">
                    {cmd.hint}
                  </span>
                  {i === active && (
                    <CornerDownLeft size={13} className="text-zinc-400 flex-shrink-0" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
