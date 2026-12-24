import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cpu,
  Layers,
  Workflow,
  Database,
  ShieldCheck,
  ArrowLeft,
  ArrowUpRight,
  Server,
  Lock,
  Sparkles,
  Activity,
  Brain,
  Target,
  Code2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

const blurPopContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

const blurPopItem = {
  hidden: {
    opacity: 0,
    y: 16,
    filter: 'blur(8px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.55,
      ease: LUXURY_EASE,
    },
  },
};

const Architecture = () => {
  const navigate = useNavigate();
  const [activeFlow, setActiveFlow] = useState<string>('01');
  const [activeLayer, setActiveLayer] = useState<string | null>(null);
  const [activeTrust, setActiveTrust] = useState<string | null>(null);

  const productFlow = [
    {
      step: '01',
      title: 'Academic Data Layer',
      desc: 'Raw student records, course and exam marks (CA1, CA2, MTE, ETE), attendance and credits.',
      icon: Database,
      route: '/upload',
      routeLabel: 'Upload Center',
    },
    {
      step: '02',
      title: 'Academic Memory Engine',
      desc: 'Normalized multi-term data with trends, context and historical consistency.',
      icon: Layers,
      route: '/semester-vault',
      routeLabel: 'Semester Vault',
    },
    {
      step: '03',
      title: 'Pattern Detection',
      desc: 'Finds performance patterns, risk factors and subject-wise anomalies.',
      icon: Activity,
      route: '/attendance',
      routeLabel: 'Risk & Attendance',
    },
    {
      step: '04',
      title: 'AI Interpretation',
      desc: 'LLM-powered analysis that explains trends, performance shifts and key reasons.',
      icon: Sparkles,
      route: '/academic-intelligence',
      routeLabel: 'Intelligence Hub',
    },
    {
      step: '05',
      title: 'Action & Recommendations',
      desc: 'Personalized study plans, targets and early alerts tailored to the student.',
      icon: Target,
      route: '/recommendations',
      routeLabel: 'Recommendations',
    },
  ];

  const engineeringLayers = [
    {
      title: 'React & TypeScript Client',
      role: 'Presentation & Interaction',
      details:
        'Modular, responsive UI with real-time visualizations and smooth data flows.',
      icon: Layers,
      accent: 'text-emerald-300',
      glow: 'rgba(84, 214, 177, 0.14)',
    },
    {
      title: 'Firebase & Cloud Firestore',
      role: 'Persistence & Realtime Sync',
      details:
        'Secure, scalable and real-time data infrastructure with fine-grained access control.',
      icon: Database,
      accent: 'text-amber-300',
      glow: 'rgba(245, 158, 11, 0.12)',
    },
    {
      title: 'Secure AI Proxy & Health Service',
      role: 'Serverless Execution Boundary',
      details:
        'Protects API credentials, enforces usage policies and ensures high availability.',
      icon: ShieldCheck,
      accent: 'text-teal-300',
      glow: 'rgba(57, 191, 167, 0.14)',
    },
    {
      title: 'Google Gemini Pro Intelligence',
      role: 'Contextual Academic Reasoning',
      details:
        'Generative analysis for academic insights, explanations and personalized recommendations.',
      icon: Sparkles,
      accent: 'text-sky-300',
      glow: 'rgba(56, 189, 248, 0.12)',
    },
  ];

  const trustPillars = [
    {
      title: 'Zero Fabricated Analytics',
      desc: 'Insights are generated only from verified, user-provided data.',
      icon: Layers,
    },
    {
      title: 'Grounded LLM Prompting',
      desc: 'Models are constrained to real academic context and metrics.',
      icon: Brain,
    },
    {
      title: 'Client-Isolated Data',
      desc: 'Your records stay private, with strict access and security rules.',
      icon: Lock,
    },
  ];

  return (
    <div className="relative min-h-screen pt-6 pb-28 max-w-6xl mx-auto px-4 selection:bg-primary/25 selection:text-primary overflow-hidden">

      <motion.div
        variants={blurPopContainer}
        initial="hidden"
        animate="visible"
        className="relative z-10 space-y-14"
      >
        {/* Top Bar & Hero */}
        <div>
          <motion.div
            variants={blurPopItem}
            className="flex flex-wrap items-center gap-3 mb-6"
          >
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 ring-1 ring-primary/25 backdrop-blur-sm">
              <Cpu className="w-3.5 h-3.5 text-primary" />
              <span className="text-[11px] font-semibold text-primary tracking-wide">
                System Architecture
              </span>
            </div>
          </motion.div>

          <motion.h1
            variants={blurPopItem}
            className="font-serif text-4xl sm:text-5xl font-normal text-foreground tracking-[-0.02em] leading-[1.08] mb-4"
          >
            How{' '}
            <span className="bg-gradient-to-r from-[#54D6B1] to-[#39BFA7] bg-clip-text text-transparent">
              APIS
            </span>{' '}
            Is Built
          </motion.h1>

          <motion.p
            variants={blurPopItem}
            className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed"
          >
            APIS separates raw academic records from analytical intelligence. AI is a reasoning layer on top of verifiable data — not the source of truth.
          </motion.p>
        </div>

        {/* SECTION 1: PRODUCT FLOW ARCHITECTURE */}
        <motion.section
          variants={blurPopContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          className="space-y-6"
        >
          <motion.div variants={blurPopItem} className="flex items-start gap-3">
            <div className="mt-0.5 p-2 rounded-xl bg-primary/10 text-primary">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                Product Flow Architecture
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                The end-to-end transformation of raw student records into verified intelligence.
              </p>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {productFlow.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = activeFlow === item.step;

              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{
                    duration: 0.5,
                    delay: idx * 0.05,
                    ease: LUXURY_EASE,
                  }}
                  onMouseEnter={() => setActiveFlow(item.step)}
                  onClick={() => setActiveFlow(item.step)}
                  className={`group relative rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 cursor-pointer overflow-hidden ${
                    isSelected
                      ? 'bg-card/65 backdrop-blur-md shadow-[0_14px_38px_rgba(0,0,0,0.22)] -translate-y-0.5'
                      : 'bg-card/30 backdrop-blur-sm hover:bg-card/50'
                  }`}
                >
                  {/* Dynamic aqua glow sweep */}
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500"
                    style={{
                      opacity: isSelected ? 1 : 0,
                      background:
                        'radial-gradient(280px circle at 50% 100%, rgba(84, 214, 177, 0.16), transparent 70%)',
                    }}
                  />

                  <div className="relative z-10 space-y-4">
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
                          isSelected
                            ? 'bg-primary/20 text-primary shadow-[0_0_20px_rgba(84,214,177,0.25)] scale-105'
                            : 'bg-primary/10 text-primary/80 group-hover:bg-primary/15'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold text-muted-foreground/60 tabular-nums">
                        {item.step}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-foreground leading-snug transition-colors group-hover:text-primary">
                        {item.title}
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed transition-colors group-hover:text-foreground/80">
                        {item.desc}
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 pt-4 mt-2 min-h-[28px]">
                    <AnimatePresence>
                      {isSelected && (
                        <motion.button
                          type="button"
                          initial={{ opacity: 0, y: 4, filter: 'blur(4px)' }}
                          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                          exit={{ opacity: 0, y: 4, filter: 'blur(4px)' }}
                          transition={{ duration: 0.22, ease: LUXURY_EASE }}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(item.route);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                        >
                          <span>{item.routeLabel}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* SECTION 2: ENGINEERING & INFRASTRUCTURE STACK */}
        <motion.section
          variants={blurPopContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          className="space-y-6"
        >
          <motion.div variants={blurPopItem} className="flex items-start gap-3">
            <div className="mt-0.5 p-2 rounded-xl bg-primary/10 text-primary">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                Engineering &amp; Infrastructure Stack
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                A reliable, scalable and secure foundation for real academic impact.
              </p>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {engineeringLayers.map((layer, idx) => {
              const Icon = layer.icon;
              const isHovered = activeLayer === layer.title;

              return (
                <motion.div
                  key={layer.title}
                  initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{
                    duration: 0.5,
                    delay: idx * 0.05,
                    ease: LUXURY_EASE,
                  }}
                  onMouseEnter={() => setActiveLayer(layer.title)}
                  onMouseLeave={() => setActiveLayer(null)}
                  className={`group relative rounded-2xl p-6 transition-all duration-300 overflow-hidden ${
                    isHovered
                      ? 'bg-card/65 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.2)] -translate-y-0.5'
                      : 'bg-card/35 backdrop-blur-sm'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500"
                    style={{
                      opacity: isHovered ? 1 : 0.35,
                      background: `radial-gradient(360px circle at 10% 50%, ${layer.glow}, transparent 70%)`,
                    }}
                  />

                  <div className="relative z-10 flex items-start gap-4">
                    <div
                      className={`p-3 rounded-xl bg-background/40 transition-transform duration-300 shrink-0 ${
                        isHovered ? 'scale-110' : 'scale-100'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${layer.accent}`} />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-sm sm:text-base font-bold text-foreground transition-colors group-hover:text-primary">
                        {layer.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed transition-colors group-hover:text-foreground/85">
                        {layer.details}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* SECTION 3: DATA INTEGRITY & TRUST GUARANTEE */}
        <motion.section
          initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-30px' }}
          transition={{ duration: 0.6, ease: LUXURY_EASE }}
          className="relative rounded-3xl p-7 sm:p-8 bg-card/35 backdrop-blur-md overflow-hidden"
        >
          {/* Dynamic aqua corner shimmer */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(84, 214, 177, 0.2) 0%, transparent 70%)',
            }}
            animate={{
              scale: [1, 1.15, 1],
              opacity: [0.55, 0.85, 0.55],
            }}
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/15 text-primary">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-foreground tracking-tight">
                Data Integrity &amp;{' '}
                <span className="bg-gradient-to-r from-[#54D6B1] to-[#39BFA7] bg-clip-text text-transparent">
                  Trust Guarantee
                </span>
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {trustPillars.map((pillar) => {
                const Icon = pillar.icon;
                const isHovered = activeTrust === pillar.title;
                return (
                  <div
                    key={pillar.title}
                    onMouseEnter={() => setActiveTrust(pillar.title)}
                    onMouseLeave={() => setActiveTrust(null)}
                    className={`rounded-xl p-3 -m-3 transition-all duration-200 ${
                      isHovered ? 'bg-foreground/[0.04] translate-x-0.5' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Icon
                        className={`w-4 h-4 mt-0.5 shrink-0 transition-colors ${
                          isHovered ? 'text-primary' : 'text-primary/75'
                        }`}
                      />
                      <div className="space-y-1 text-xs leading-relaxed">
                        <strong className="text-foreground block text-sm font-semibold">
                          {pillar.title}
                        </strong>
                        <p className="text-muted-foreground transition-colors">
                          {pillar.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>
      </motion.div>
    </div>
  );
};

export default Architecture;
