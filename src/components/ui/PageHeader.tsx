import { cn } from '../../lib/utils.ts';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}

/**
 * Shared page header — establishes hierarchy without shouting.
 * Prefer sentence case titles; keep eyebrows short and scannable.
 */
export const PageHeader = ({
  eyebrow,
  title,
  description,
  actions,
  className,
}: PageHeaderProps) => {
  return (
    <header
      className={cn(
        'flex flex-col md:flex-row md:items-end justify-between gap-6 pb-4',
        className
      )}
    >
      <div className="min-w-0 space-y-2">
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {eyebrow}
          </p>
        )}
        <h1 className="font-serif text-4xl sm:text-[44px] font-normal tracking-[-0.02em] leading-[1.08] text-foreground">
          {title}
        </h1>
        {description && (
          <p className="text-sm sm:text-[15px] text-muted-foreground max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
        <div className="pt-2">
          <span className="block w-8 h-[2px] rounded-full bg-primary/80" aria-hidden />
        </div>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>
      )}
    </header>
  );
};
