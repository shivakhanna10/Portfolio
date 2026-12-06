"use client";

import { Command } from "cmdk";
import {
  ArrowRight,
  AtSign,
  Briefcase,
  Copy,
  Download,
  Hash,
  MoonStar,
  PenLine,
  SquareArrowOutUpRight,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useThemeSwitch } from "./ThemeToggle";
import { useToast } from "./ui/Toast";
import { ShortcutHint } from "./PaletteProvider";

export interface PaletteData {
  sections: { id: string; label: string }[];
  hasWriting: boolean;
  projects: { slug: string; title: string; year: number }[];
  email: string;
  resumeUrl: string | null;
  github: string | null;
  linkedin: string | null;
}

function Item({
  icon: Icon,
  children,
  onSelect,
  hint,
  keywords,
}: {
  icon: LucideIcon;
  children: string;
  onSelect: () => void;
  hint?: React.ReactNode;
  keywords?: string[];
}) {
  return (
    <Command.Item onSelect={onSelect} keywords={keywords} value={children}>
      <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
      <span className="flex-1 truncate">{children}</span>
      {hint ? <span className="font-mono text-[11.5px] tracking-[0.04em] text-muted">{hint}</span> : null}
    </Command.Item>
  );
}

export default function CommandPalette({
  data,
  open,
  onOpenChange,
}: {
  data: PaletteData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const switchTheme = useThemeSwitch();

  const run = (fn: () => void) => () => {
    onOpenChange(false);
    fn();
  };

  const go = (href: string) => run(() => router.push(href));
  const openExternal = (href: string) => run(() => window.open(href, "_blank", "noopener,noreferrer"));

  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Command menu"
      overlayClassName="cmdk-overlay"
      contentClassName="cmdk-dialog"
      loop
    >
      <Command.Input placeholder="Type a command or search…" />
      <Command.List>
        <Command.Empty>No results.</Command.Empty>

        <Command.Group heading="Navigate">
          <Item icon={Hash} onSelect={go("/")} keywords={["home", "top"]}>
            Home
          </Item>
          {data.sections.map((s) => (
            <Item key={s.id} icon={Hash} onSelect={go(`/#${s.id}`)}>
              {s.label}
            </Item>
          ))}
          {data.hasWriting ? (
            <Item icon={PenLine} onSelect={go("/writing")} keywords={["blog", "posts", "notes"]}>
              All writing
            </Item>
          ) : null}
        </Command.Group>

        {data.projects.length ? (
          <Command.Group heading="Projects">
            {data.projects.map((p) => (
              <Item
                key={p.slug}
                icon={Briefcase}
                onSelect={go(`/work/${p.slug}`)}
                keywords={["case study", String(p.year)]}
                hint={p.year}
              >
                {p.title}
              </Item>
            ))}
          </Command.Group>
        ) : null}

        <Command.Group heading="Actions">
          <Item
            icon={Copy}
            keywords={["email", "contact", "mail"]}
            onSelect={run(() => {
              navigator.clipboard.writeText(data.email).then(
                () => toast("Email copied"),
                () => toast(data.email),
              );
            })}
          >
            Copy email
          </Item>
          <Item icon={MoonStar} keywords={["dark", "light", "mode"]} onSelect={run(() => switchTheme())}>
            Toggle theme
          </Item>
          {data.resumeUrl ? (
            <Item icon={Download} keywords={["cv", "resume", "pdf"]} onSelect={openExternal(data.resumeUrl)}>
              Download résumé
            </Item>
          ) : null}
          {data.github ? (
            <Item icon={SquareArrowOutUpRight} keywords={["code", "repos"]} onSelect={openExternal(data.github)}>
              Open GitHub
            </Item>
          ) : null}
          {data.linkedin ? (
            <Item icon={SquareArrowOutUpRight} onSelect={openExternal(data.linkedin)}>
              Open LinkedIn
            </Item>
          ) : null}
          <Item icon={AtSign} keywords={["hire", "email", "form"]} onSelect={go("/#contact")}>
            Get in touch
          </Item>
        </Command.Group>
      </Command.List>
      <div className="flex items-center justify-between border-t border-border px-4 py-3 font-mono text-[11.5px] uppercase tracking-[0.04em] text-muted">
        <span className="inline-flex items-center gap-2">
          <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" /> Enter to run
        </span>
        <span className="inline-flex items-center gap-3">
          <span>Esc to close</span>
          <span aria-hidden="true" className="hidden sm:inline">
            <ShortcutHint />
          </span>
        </span>
      </div>
    </Command.Dialog>
  );
}
