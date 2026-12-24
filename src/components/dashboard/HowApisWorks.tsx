import { memo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface WorkflowStage {
  number: string;
  tag: string;
  title: string;
  line1: string;
  line2: string;
  details: [string, string, string];
  route: string;
  routeLabel: string;
  variant?: 'default' | 'warning' | 'highlight';
}

const STAGES: WorkflowStage[] = [
  {
    number: '01',
    tag: 'DATA INGESTION & NORMALIZATION',
    title: 'Collect & unify academic records',
    line1:
      'APIS brings assessment scores, attendance, and syllabus data into one consistent academic record.',
    line2:
      'Instead of isolated spreadsheets or portals, every record is structured for reliable analysis.',
    details: [
      'CA1, CA2 & mid-term marks',
      'End-term examination results',
      'Lecture attendance & syllabus structure',
    ],
    route: '/upload',
    routeLabel: 'Open Upload Center',
  },
  {
    number: '02',
    tag: 'LONGITUDINAL PERFORMANCE MODEL',
    title: 'Build longitudinal academic memory',
    line1:
      'APIS connects records across semesters to build a persistent view of academic progress.',
    line2:
      'It tracks cumulative performance, credit velocity, and consistency—not just the latest result.',
    details: [
      'Term-over-term GPA trends',
      'Historical academic record',
      'Consistency & stability indicators',
    ],
    route: '/semester-vault',
    routeLabel: 'Explore Semester Vault',
  },
  {
    number: '03',
    tag: 'DETERMINISTIC PATTERN ANALYSIS',
    title: 'Detect hidden patterns & risks',
    line1:
      'Rule-based checks identify academic vulnerabilities before they become difficult to recover from.',
    line2:
      'APIS flags credit exposure, attendance drops, and subject-level performance inconsistencies.',
    details: [
      'Credit & eligibility exposure',
      'Attendance threshold alerts',
      'Subject-level risk patterns',
    ],
    route: '/attendance',
    routeLabel: 'Inspect Risk & Attendance',
    variant: 'warning',
  },
  {
    number: '04',
    tag: 'CONTEXTUAL AI INTERPRETATION',
    title: 'Interpret performance in context',
    line1:
      'AI explains verified trends in plain language, connecting performance shifts to measurable evidence.',
    line2:
      'It adds context to the numbers while keeping the underlying academic records authoritative.',
    details: [
      'Plain-language summaries',
      'Workload & pressure insights',
      'Evidence-grounded explanations',
    ],
    route: '/academic-intelligence',
    routeLabel: 'Open Academic Intelligence',
  },
  {
    number: '05',
    tag: 'STRATEGIC EXECUTION & PLANNING',
    title: 'Turn insights into actionable recommendations',
    line1:
      'APIS converts analysis into target scores, study priorities, and practical revision roadmaps.',
    line2:
      'Students can see what to focus on next—and how each action may affect their academic goals.',
    details: [
      'Target score calculations',
      'Prioritized study timelines',
      'Proactive risk mitigation',
    ],
    route: '/recommendations',
    routeLabel: 'View Recommendations',
    variant: 'highlight',
  },
];

export const HowApisWorks = memo(() => {
  const navigate = useNavigate();
  const pinSectionRef = useRef<HTMLDivElement>(null);
  const stageRefs = useRef<(HTMLElement | null)[]>([]);
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const counterRef = useRef<HTMLSpanElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  useEffect(() => {
    const pinEl = pinSectionRef.current;
    if (!pinEl) return;

    const mm = gsap.matchMedia();

    // Desktop & Tablet: Pinned 3D scrub storytelling
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const stages = stageRefs.current.filter((el): el is HTMLElement => el !== null);
      if (stages.length !== STAGES.length) return;

      // Initial spatial placement: Chapter 01 in sharp foreground, 02-05 recessed in depth
      stages.forEach((el, idx) => {
        if (idx === 0) {
          gsap.set(el, {
            opacity: 1,
            scale: 1,
            z: 0,
            y: 0,
            force3D: true,
            pointerEvents: 'auto',
          });
        } else {
          gsap.set(el, {
            opacity: 0,
            scale: 0.9,
            z: -110,
            y: 32,
            force3D: true,
            pointerEvents: 'none',
          });
        }
      });

      let lastActiveIndex = -1;
      const updateHud = (activeIndex: number) => {
        if (activeIndex === lastActiveIndex) return;
        lastActiveIndex = activeIndex;

        if (counterRef.current) {
          counterRef.current.textContent = `${String(activeIndex + 1).padStart(2, '0')} / 05`;
        }
        markerRefs.current.forEach((btn, idx) => {
          if (!btn) return;
          btn.dataset.active = idx === activeIndex ? 'true' : 'false';
        });
        if (auraRef.current) {
          const isWarning = STAGES[activeIndex]?.variant === 'warning';
          auraRef.current.style.background = isWarning
            ? 'radial-gradient(620px circle at 50% 48%, rgba(228, 198, 109, 0.10), transparent 72%)'
            : 'radial-gradient(620px circle at 50% 48%, rgba(31, 129, 118, 0.14), transparent 72%)';
        }
      };

      updateHud(0);

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
      });

      // 4 sequential transitions across the 5 chapters (GPU-composited transform + opacity only)
      for (let i = 0; i < stages.length - 1; i++) {
        const current = stages[i];
        const next = stages[i + 1];
        const slotStart = i * 1.0;

        // Current chapter recedes into distant depth
        tl.to(
          current,
          {
            opacity: 0,
            scale: 0.88,
            z: -120,
            y: -24,
            force3D: true,
            pointerEvents: 'none',
            duration: 0.72,
          },
          slotStart + 0.18
        );

        // Next chapter emerges from distant background into sharp foreground
        tl.fromTo(
          next,
          {
            opacity: 0,
            scale: 0.9,
            z: -110,
            y: 32,
            force3D: true,
            pointerEvents: 'none',
          },
          {
            opacity: 1,
            scale: 1,
            z: 0,
            y: 0,
            force3D: true,
            pointerEvents: 'auto',
            duration: 0.78,
          },
          slotStart + 0.28
        );
      }

      // Hold final chapter briefly before unpinning cleanly
      tl.to({}, { duration: 0.3 });

      const st = ScrollTrigger.create({
        animation: tl,
        trigger: pinEl,
        start: 'top 92px',
        end: '+=2600',
        pin: true,
        scrub: 0.45,
        fastScrollEnd: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const idx = Math.min(
            STAGES.length - 1,
            Math.max(0, Math.round(self.progress * (STAGES.length - 1)))
          );
          updateHud(idx);
        },
      });

      triggerRef.current = st;

      return () => {
        st.kill();
        triggerRef.current = null;
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  const scrollToChapter = (index: number) => {
    const st = triggerRef.current;
    if (!st) return;
    const targetScroll = st.start + (st.end - st.start) * (index / (STAGES.length - 1));
    window.scrollTo({ top: targetScroll, behavior: 'smooth' });
  };

  return (
    <section
      aria-label="How APIS works"
      className="relative w-full py-6 selection:bg-primary/25 selection:text-primary"
    >
      {/* Desktop & Tablet Pinned 3D Storytelling Chamber */}
      <div
        ref={pinSectionRef}
        className="hidden md:flex flex-col justify-between min-h-[calc(100vh-112px)] py-6 relative"
      >
        {/* Subtle atmospheric emerald illumination responding to active chapter */}
        <div
          ref={auraRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-all duration-700"
          style={{
            background:
              'radial-gradient(620px circle at 50% 48%, rgba(31, 129, 118, 0.14), transparent 72%)',
          }}
        />

        {/* Top Editorial Header + Minimal Progress Indicator */}
        <div className="relative z-10 flex items-end justify-between gap-6 border-b border-border/30 pb-5">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
              APIS / ACADEMIC INTELLIGENCE SYSTEM
            </p>
            <h2 className="font-serif text-4xl lg:text-[46px] font-normal leading-[1.06] tracking-[-0.02em] text-foreground">
              How APIS works
            </h2>
          </div>

          {/* Minimal 01 / 05 Progress Indicator */}
          <div className="flex items-center gap-4 pb-1">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Workflow chapters">
              {STAGES.map((stage, idx) => (
                <button
                  key={stage.number}
                  ref={(el) => {
                    markerRefs.current[idx] = el;
                  }}
                  type="button"
                  data-active={idx === 0 ? 'true' : 'false'}
                  onClick={() => scrollToChapter(idx)}
                  aria-label={`Jump to stage ${stage.number}: ${stage.title}`}
                  className="h-1.5 rounded-full transition-all duration-300 cursor-pointer bg-border/60 w-3 data-[active=true]:w-7 data-[active=true]:bg-primary hover:bg-primary/60"
                />
              ))}
            </div>
            <span
              ref={counterRef}
              className="text-xs font-semibold tracking-[0.18em] text-foreground/85 tabular-nums min-w-[54px] text-right"
            >
              01 / 05
            </span>
          </div>
        </div>

        {/* 3D Perspective Stage Chamber (One Stage at a Time) */}
        <div
          className="relative z-10 flex-1 flex items-center justify-center my-6"
          style={{ perspective: '1400px' }}
        >
          <div
            className="relative w-full max-w-4xl min-h-[340px]"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {STAGES.map((stage, idx) => {
              const isWarning = stage.variant === 'warning';
              return (
                <article
                  key={stage.number}
                  ref={(el) => {
                    stageRefs.current[idx] = el;
                  }}
                  className="absolute inset-0 flex flex-col justify-center rounded-3xl px-8 py-9 lg:px-12 lg:py-11 bg-card/85 shadow-[0_24px_64px_rgba(0,0,0,0.28)]"
                  style={{ willChange: 'transform, opacity' }}
                >
                  <div className="flex items-start gap-7 lg:gap-9">
                    {/* Chapter Number */}
                    <div
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-semibold tabular-nums select-none ${
                        isWarning
                          ? 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/35'
                          : 'bg-primary/15 text-primary ring-1 ring-primary/35'
                      }`}
                    >
                      {stage.number}
                    </div>

                    {/* Chapter Content */}
                    <div className="flex-1 min-w-0 space-y-4">
                      <div className="flex items-center justify-between gap-4">
                        <p
                          className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${
                            isWarning ? 'text-amber-400' : 'text-primary'
                          }`}
                        >
                          {stage.tag}
                        </p>

                        <button
                          type="button"
                          onClick={() => navigate(stage.route)}
                          className={`inline-flex items-center gap-1 text-xs font-medium transition-colors cursor-pointer ${
                            isWarning
                              ? 'text-amber-300/90 hover:text-amber-200'
                              : 'text-primary hover:text-primary/80'
                          }`}
                        >
                          <span>{stage.routeLabel}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h3 className="font-serif text-3xl lg:text-[38px] font-normal leading-[1.12] tracking-[-0.02em] text-foreground">
                        {stage.title}
                      </h3>

                      <div className="space-y-1.5 text-[15px] lg:text-base font-normal leading-relaxed text-muted-foreground max-w-2xl">
                        <p>{stage.line1}</p>
                        <p>{stage.line2}</p>
                      </div>

                      <div className="pt-4 mt-2 border-t border-border/25">
                        <ul className="grid grid-cols-3 gap-4">
                          {stage.details.map((detail) => (
                            <li
                              key={detail}
                              className="flex items-center gap-2.5 text-[13px] font-medium text-foreground/80"
                            >
                              <span
                                aria-hidden="true"
                                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                                  isWarning ? 'bg-amber-400' : 'bg-primary'
                                }`}
                              />
                              <span>{detail}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Subtle Editorial Footer */}
        <div className="relative z-10 flex items-center justify-between border-t border-border/25 pt-4 text-[11px] font-medium tracking-[0.16em] text-muted-foreground/70 uppercase">
          <span>APIS — ACADEMIC INTELLIGENCE SYSTEM</span>
          <span>VERIFIED DATA → CLEAR INSIGHT → BETTER ACTION</span>
        </div>
      </div>

      {/* Mobile & Reduced-Motion Clean Editorial Flow (No Pinning Compromise) */}
      <div className="md:hidden space-y-6">
        <div className="border-b border-border/30 pb-5 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
            APIS / ACADEMIC INTELLIGENCE SYSTEM
          </p>
          <h2 className="font-serif text-3xl font-normal leading-[1.1] tracking-[-0.02em] text-foreground">
            How APIS works
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            From scattered university records to clear, actionable academic intelligence.
          </p>
        </div>

        <div className="space-y-4">
          {STAGES.map((stage) => {
            const isWarning = stage.variant === 'warning';
            return (
              <article
                key={stage.number}
                className="rounded-2xl p-5 bg-card/45 backdrop-blur-sm space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      isWarning ? 'text-amber-400' : 'text-primary'
                    }`}
                  >
                    {stage.number} — {stage.tag}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(stage.route)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary"
                  >
                    <span>{stage.routeLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h3 className="font-serif text-2xl font-normal leading-snug tracking-[-0.015em] text-foreground">
                  {stage.title}
                </h3>

                <p className="text-sm text-muted-foreground leading-relaxed">
                  {stage.line1} {stage.line2}
                </p>

                <ul className="pt-3 border-t border-border/25 space-y-1.5">
                  {stage.details.map((detail) => (
                    <li
                      key={detail}
                      className="flex items-center gap-2 text-xs font-medium text-foreground/80"
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          isWarning ? 'bg-amber-400' : 'bg-primary'
                        }`}
                      />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
});

HowApisWorks.displayName = 'HowApisWorks';
