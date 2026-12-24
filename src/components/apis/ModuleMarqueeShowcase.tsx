import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  TrendingUp,
  BrainCircuit,
  CalendarCheck,
  BookOpenCheck,
  UploadCloud,
  Sparkles,
  Library,
  ShieldCheck,
  UserCheck,
  Cpu,
  Database,
  ArrowUpRight,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import './ModuleMarqueeShowcase.css';

interface MarqueeModuleItem {
  title: string;
  tag: string;
  description: string;
  route: string;
  icon: LucideIcon;
  accentClass: string;
  badgeClass: string;
}

const TOP_ROW_MODULES: MarqueeModuleItem[] = [
  {
    title: 'Semester Vault',
    tag: 'Records',
    description: 'Longitudinal SGPA, earned credits, and verified course ledgers across every semester.',
    route: '/semester-vault',
    icon: GraduationCap,
    accentClass: 'text-primary',
    badgeClass: 'bg-primary/10 text-primary border-primary/20',
  },
  {
    title: 'CGPA Trajectory',
    tag: 'Analytics',
    description: 'Real-time cumulative grade progression and credit weighting.',
    route: '/academic-intelligence',
    icon: TrendingUp,
    accentClass: 'text-emerald-400',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  },
  {
    title: 'Academic Intelligence',
    tag: 'AI Core',
    description: 'Automated risk modeling, momentum tracking, and performance forecasting.',
    route: '/academic-intelligence',
    icon: BrainCircuit,
    accentClass: 'text-cyan-400',
    badgeClass: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  },
  {
    title: 'Attendance Vault',
    tag: 'Guardrail',
    description: '75% threshold tracking with safe-skip margin alerts.',
    route: '/attendance',
    icon: CalendarCheck,
    accentClass: 'text-amber-400',
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  },
  {
    title: 'Assignment Tracker',
    tag: 'Workflow',
    description: 'Deadline prioritization, submission status, and active coursework load balance.',
    route: '/assignments',
    icon: BookOpenCheck,
    accentClass: 'text-sky-400',
    badgeClass: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  },
  {
    title: 'Upload Center',
    tag: 'Parser',
    description: 'Structured extraction for transcripts and grade sheets.',
    route: '/upload',
    icon: UploadCloud,
    accentClass: 'text-violet-400',
    badgeClass: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  },
];

const BOTTOM_ROW_MODULES: MarqueeModuleItem[] = [
  {
    title: 'AI Recommendations',
    tag: 'Guidance',
    description: 'Actionable study focus and recovery plans.',
    route: '/recommendations',
    icon: Sparkles,
    accentClass: 'text-primary',
    badgeClass: 'bg-primary/10 text-primary border-primary/20',
  },
  {
    title: 'LMS Workspace',
    tag: 'Courses',
    description: 'Unified view of enrolled subjects, lecture resources, and syllabus progress.',
    route: '/lms',
    icon: Library,
    accentClass: 'text-indigo-400',
    badgeClass: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  },
  {
    title: 'Academic Memory',
    tag: 'Sync',
    description: 'Encrypted cloud snapshots of your academic history.',
    route: '/dashboard',
    icon: ShieldCheck,
    accentClass: 'text-emerald-400',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  },
  {
    title: 'Profile & Activity Logs',
    tag: 'Identity',
    description: 'Manage scholar credentials, security preferences, and full session audit logs.',
    route: '/profile',
    icon: UserCheck,
    accentClass: 'text-teal-400',
    badgeClass: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
  },
  {
    title: 'System Architecture',
    tag: 'Platform',
    description: 'Modular intelligence pipeline built for reliability.',
    route: '/architecture',
    icon: Cpu,
    accentClass: 'text-orange-400',
    badgeClass: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  },
  {
    title: 'Data Ownership',
    tag: 'Export',
    description: 'Full control over your academic records with one-click portable archive export.',
    route: '/legal/data-ownership',
    icon: Database,
    accentClass: 'text-rose-400',
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  },
];

function ShowcaseStrip({
  items,
  reverse = false,
  onNavigate,
}: {
  items: MarqueeModuleItem[];
  reverse?: boolean;
  onNavigate: (route: string) => void;
}) {
  return (
    <div className="apis-showcase-strip">
      <div className={`apis-ticker ${reverse ? 'apis-ticker-reverse' : ''}`}>
        {[0, 1, 2].map((copy) => (
          <div className="apis-card-set" key={copy} aria-hidden={copy !== 1}>
            {items.map((item, i) => {
              const Icon = item.icon;
              const isWide = reverse ? i % 2 === 1 : i % 2 === 0;
              return (
                <button
                  key={`${copy}-${item.title}`}
                  type="button"
                  tabIndex={copy === 1 ? 0 : -1}
                  onClick={() => onNavigate(item.route)}
                  className={`apis-module-card ${
                    isWide ? 'wide' : 'narrow'
                  } text-left bg-card/85 hover:bg-card border border-border/70 hover:border-primary/40 p-5 flex flex-col justify-between group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-background/80 border border-border/60 flex items-center justify-center shrink-0">
                        <Icon className={`w-4 h-4 ${item.accentClass}`} />
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${item.badgeClass}`}
                      >
                        {item.tag}
                      </span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-sm font-bold text-foreground tracking-tight truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export const ModuleMarqueeShowcase = () => {
  const navigate = useNavigate();

  return (
    <div className="apis-marquee-root">
      <section
        className="apis-marquee-section"
        aria-labelledby="apis-ecosystem-title"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary mb-1">
              Connected Ecosystem
            </p>
            <h2
              id="apis-ecosystem-title"
              className="font-serif text-2xl sm:text-3xl font-normal text-foreground tracking-[-0.02em]"
            >
              APIS Intelligence Modules
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigate('/academic-intelligence')}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-card hover:bg-card/80 border border-border/80 text-xs font-semibold text-foreground transition-colors cursor-pointer"
          >
            Open Intelligence Hub
            <ArrowUpRight className="w-3.5 h-3.5 text-primary" />
          </button>
        </div>

        <div className="apis-marquee-gallery">
          <ShowcaseStrip items={TOP_ROW_MODULES} onNavigate={navigate} />
          <ShowcaseStrip
            items={BOTTOM_ROW_MODULES}
            reverse
            onNavigate={navigate}
          />
        </div>
      </section>
    </div>
  );
};
