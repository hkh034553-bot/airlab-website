import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import TitleReveal from '../components/ui/TitleReveal'
import BlurReveal from '../components/ui/blur-reveal'
import OptimizedTiltCard from '@/components/ui/optimized-tilt-card'
import PageHeaderBanner from '@/components/ui/PageHeaderBanner'

const AIMS = [
  'Advance AI research in security, language, speech, and vision, with a focus on problems that matter locally.',
  'Build practical, efficient AI that works within the data, language, and resource realities of Pakistan.',
  'Close the gap between academic research and real-world deployment.',
]

const OBJECTIVES = [
  'Conduct and publish original research in adversarial AI, NLP, computer vision, and agentic systems.',
  'Develop AI solutions that fit local languages, data, and resource constraints.',
  'Build and share datasets, benchmarks, and tools that reflect Pakistani contexts and users.',
  'Turn research into practical, privacy-preserving prototypes that address real local needs.',
  'Train students through projects, competitions, and mentorship.',
  'Collaborate with industry, government, and academia on locally driven problems.',
]

/** Borderless SVG: Neural Research-to-Deployment Flow */
function ResearchFlowVisual() {
  return (
    <div className="w-full flex items-center justify-center py-2">
      <svg
        viewBox="0 0 360 198"
        fill="none"
        role="img"
        aria-label="Research to Deployment diagram"
        className="w-full max-w-[360px] h-auto transition-transform duration-500 hover:scale-[1.03]"
      >
        <defs>
          <linearGradient id="spineFlowGrad" x1="0" y1="0" x2="360" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9D4EDD" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#7B2CBF" stopOpacity="1" />
            <stop offset="100%" stopColor="#5A189A" stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <path
          d="M 32 82 C 100 18, 140 146, 180 82 C 220 18, 260 146, 328 82"
          stroke="url(#spineFlowGrad)"
          strokeWidth="2.2"
          strokeDasharray="6 6"
        />
        <path
          d="M 32 82 C 100 136, 140 28, 180 82 C 220 136, 260 28, 328 82"
          stroke="rgba(123,44,191,0.28)"
          strokeWidth="1.5"
        />
        {[
          { cx: 32, cy: 82, r: 9 },
          { cx: 106, cy: 59, r: 5 },
          { cx: 180, cy: 82, r: 12 },
          { cx: 254, cy: 105, r: 5 },
          { cx: 328, cy: 82, r: 9 },
        ].map((n, i) => (
          <g key={i}>
            <circle cx={n.cx} cy={n.cy} r={n.r + 9} fill="rgba(123,44,191,0.12)" />
            <circle cx={n.cx} cy={n.cy} r={n.r} fill="#FFFFFF" stroke="#7B2CBF" strokeWidth="2.2" />
            <circle cx={n.cx} cy={n.cy} r={n.r * 0.42} fill="#7B2CBF" />
          </g>
        ))}
        <text
          x="180"
          y="182"
          textAnchor="middle"
          fill="#5A189A"
          fillOpacity="0.72"
          fontSize="11"
          fontWeight="600"
          letterSpacing="2.4"
        >
          RESEARCH → DEPLOYMENT
        </text>
      </svg>
    </div>
  )
}

/** Borderless SVG: Orbital Vision */
function VisionOrbitVisual() {
  return (
    <div className="w-full flex items-center justify-center py-2">
      <svg
        viewBox="0 0 280 205"
        fill="none"
        role="img"
        aria-label="Building AI Locally orbital diagram"
        className="w-full max-w-[280px] h-auto transition-transform duration-500 hover:scale-[1.03]"
      >
        <circle cx="140" cy="88" r="72" stroke="rgba(123,44,191,0.22)" strokeWidth="1.35" strokeDasharray="4 4" />
        <circle cx="140" cy="88" r="50" stroke="rgba(123,44,191,0.38)" strokeWidth="1.6" />
        <ellipse
          cx="140"
          cy="88"
          rx="84"
          ry="26"
          transform="rotate(-22 140 88)"
          stroke="#7B2CBF"
          strokeOpacity="0.7"
          strokeWidth="1.7"
        />
        <ellipse
          cx="140"
          cy="88"
          rx="84"
          ry="26"
          transform="rotate(22 140 88)"
          stroke="#9D4EDD"
          strokeOpacity="0.5"
          strokeWidth="1.5"
        />
        <circle cx="140" cy="88" r="15" fill="rgba(123,44,191,0.14)" stroke="#7B2CBF" strokeWidth="2.2" />
        <circle cx="140" cy="88" r="5.5" fill="#7B2CBF" />
        <circle cx="214" cy="58" r="5" fill="#7B2CBF" />
        <circle cx="68" cy="120" r="4.5" fill="#9D4EDD" />
        <text
          x="140"
          y="190"
          textAnchor="middle"
          fill="#5A189A"
          fillOpacity="0.75"
          fontSize="11"
          fontWeight="600"
          letterSpacing="2.4"
        >
          BUILDING AI LOCALLY
        </text>
      </svg>
    </div>
  )
}

/** Borderless SVG: Mission Convergence */
function MissionConvergenceVisual() {
  return (
    <div className="w-full flex items-center justify-center py-2">
      <svg
        viewBox="0 0 280 188"
        fill="none"
        role="img"
        aria-label="Research to Impact convergence diagram"
        className="w-full max-w-[280px] h-auto transition-transform duration-500 hover:scale-[1.03]"
      >
        {[24, 58, 94, 128].map((y, idx) => (
          <path
            key={idx}
            d={`M 24 ${y} C 100 ${y}, 140 76, 236 76`}
            stroke="rgba(199,125,255,0.5)"
            strokeWidth="1.85"
          />
        ))}
        {[24, 58, 94, 128].map((y, idx) => (
          <circle key={idx} cx="24" cy={y} r="5.5" fill="#10002B" stroke="#C77DFF" strokeWidth="2.2" />
        ))}
        <circle cx="236" cy="76" r="22" fill="rgba(199,125,255,0.16)" />
        <circle cx="236" cy="76" r="11" fill="#C77DFF" />
        <circle cx="236" cy="76" r="4" fill="#FFFFFF" />
        <text
          x="140"
          y="174"
          textAnchor="middle"
          fill="#E0AAFF"
          fillOpacity="0.75"
          fontSize="11"
          fontWeight="600"
          letterSpacing="2.4"
        >
          RESEARCH → IMPACT
        </text>
      </svg>
    </div>
  )
}

/** Borderless SVG: Aims Target & Alignment */
function AimsTargetVisual() {
  return (
    <div className="w-full flex items-center justify-center py-2">
      <svg
        viewBox="0 0 280 198"
        fill="none"
        role="img"
        aria-label="Focus to Deployment target diagram"
        className="w-full max-w-[280px] h-auto transition-transform duration-500 hover:scale-[1.03]"
      >
        <circle cx="140" cy="82" r="64" stroke="rgba(123,44,191,0.22)" strokeWidth="1.35" strokeDasharray="4 4" />
        <circle cx="140" cy="82" r="42" stroke="rgba(123,44,191,0.42)" strokeWidth="1.6" />
        <circle cx="140" cy="82" r="22" stroke="#7B2CBF" strokeWidth="1.9" />
        {[
          { x1: 32, y1: 32 },
          { x1: 32, y1: 82 },
          { x1: 32, y1: 132 },
        ].map((line, i) => (
          <g key={i}>
            <line
              x1={line.x1}
              y1={line.y1}
              x2="126"
              y2="82"
              stroke="rgba(123,44,191,0.48)"
              strokeWidth="1.6"
            />
            <circle cx={line.x1} cy={line.y1} r="5" fill="#FFFFFF" stroke="#7B2CBF" strokeWidth="2.2" />
          </g>
        ))}
        <circle cx="140" cy="82" r="9.5" fill="#7B2CBF" />
        <circle cx="140" cy="82" r="3.5" fill="#FFFFFF" />
        <line x1="158" y1="82" x2="248" y2="82" stroke="#7B2CBF" strokeWidth="1.8" strokeDasharray="4 4" />
        <circle cx="248" cy="82" r="5.5" fill="#7B2CBF" />
        <text
          x="140"
          y="184"
          textAnchor="middle"
          fill="#5A189A"
          fillOpacity="0.72"
          fontSize="11"
          fontWeight="600"
          letterSpacing="2.4"
        >
          FOCUS → DEPLOYMENT
        </text>
      </svg>
    </div>
  )
}

/** Borderless SVG: Objectives Execution Matrix */
function ObjectivesMatrixVisual() {
  const nodes = [
    { cx: 70, cy: 38 },
    { cx: 140, cy: 28 },
    { cx: 210, cy: 38 },
    { cx: 70, cy: 124 },
    { cx: 140, cy: 134 },
    { cx: 210, cy: 124 },
  ]
  return (
    <div className="w-full flex items-center justify-center py-2">
      <svg
        viewBox="0 0 280 198"
        fill="none"
        role="img"
        aria-label="6 Pillars of Execution diagram"
        className="w-full max-w-[300px] h-auto transition-transform duration-500 hover:scale-[1.03]"
      >
        {nodes.map((n, idx) => (
          <line
            key={`l-${idx}`}
            x1="140"
            y1="81"
            x2={n.cx}
            y2={n.cy}
            stroke="rgba(123,44,191,0.38)"
            strokeWidth="1.6"
          />
        ))}
        <polygon
          points="70,38 140,28 210,38 210,124 140,134 70,124"
          stroke="rgba(123,44,191,0.26)"
          strokeWidth="1.35"
          strokeDasharray="4 4"
        />
        {nodes.map((n, idx) => (
          <g key={`n-${idx}`}>
            <circle cx={n.cx} cy={n.cy} r="10" fill="rgba(123,44,191,0.14)" />
            <circle cx={n.cx} cy={n.cy} r="5.5" fill="#FFFFFF" stroke="#7B2CBF" strokeWidth="2.2" />
          </g>
        ))}
        <circle cx="140" cy="81" r="17" fill="rgba(123,44,191,0.14)" stroke="#7B2CBF" strokeWidth="2.2" />
        <circle cx="140" cy="81" r="6" fill="#7B2CBF" />
        <text
          x="140"
          y="182"
          textAnchor="middle"
          fill="#5A189A"
          fillOpacity="0.75"
          fontSize="11"
          fontWeight="600"
          letterSpacing="2.4"
        >
          6 PILLARS OF EXECUTION
        </text>
      </svg>
    </div>
  )
}

/** Center spine dot marker */
function SpineNode({ tone = 'light' }: { tone?: 'light' | 'lavender' | 'dark' }) {
  const toneClasses =
    tone === 'dark'
      ? 'bg-white ring-4 ring-[#240046] shadow-[0_0_16px_rgba(199,125,255,0.9)] group-hover/row:bg-[#C77DFF]'
      : tone === 'lavender'
        ? 'bg-[var(--accent-orange)] ring-4 ring-[var(--bg-surface)] shadow-[0_0_14px_rgba(123,44,191,0.5)] group-hover/row:bg-[var(--ink-dark)]'
        : 'bg-[var(--accent-orange)] ring-4 ring-[var(--bg-page)] shadow-[0_0_14px_rgba(123,44,191,0.5)] group-hover/row:bg-[var(--ink-dark)]'

  return (
    <div
      aria-hidden="true"
      className="hidden md:flex absolute left-1/2 top-16 sm:top-20 -translate-x-1/2 z-20 items-center justify-center"
    >
      <span
        className={`w-3.5 h-3.5 rounded-full transition-all duration-300 group-hover/row:scale-125 group-hover/row:shadow-[0_0_24px_rgba(199,125,255,0.95)] ${toneClasses}`}
      />
    </div>
  )
}

export default function About() {
  const timelineRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 35%', 'end 80%'],
  })
  const spineScaleY = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  })

  return (
    <div className="min-h-screen w-full bg-[var(--bg-page)] text-[var(--text-primary)] relative font-sans">
      {/* ── TOP HEADER BANNER ── */}
      <PageHeaderBanner
        title="About AIR Lab"
        description="Research-grade minds. Production-ready systems. Built for Pakistan."
      />

      {/* ── CENTER-SPINE TWO-COLUMN EDITORIAL FLOW ── */}
      <div ref={timelineRef} className="relative w-full">
        {/* Continuous center spine + scroll-driven glowing progress line */}
        <div
          aria-hidden="true"
          className="hidden md:block absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-px bg-[var(--accent-orange)]/25 z-10 pointer-events-none"
        >
          <motion.div
            style={{ scaleY: spineScaleY, transformOrigin: 'top' }}
            className="w-full h-full bg-gradient-to-b from-[#C77DFF] via-[var(--accent-orange)] to-[#3C096C] shadow-[0_0_12px_rgba(123,44,191,0.45)]"
          />
        </div>

        {/* ── ROW 1: ABOUT (Crisp White Band — Left: Diagram | Right: Header + Content) ── */}
        <motion.section
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="group/row relative w-full bg-[var(--bg-page)] text-[var(--text-primary)] py-14 sm:py-20 border-b border-[var(--border-hairline)]"
        >
          <SpineNode tone="light" />
          <div className="max-w-[1240px] mx-auto px-6 sm:px-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center">
            <div className="md:pr-4 order-2 md:order-1">
              <ResearchFlowVisual />
            </div>

            <div className="md:pl-4 space-y-4 text-left order-1 md:order-2">
              <TitleReveal
                as="h2"
                waitForPreloader
                hoverColor="var(--accent-orange)"
                className="font-head font-extrabold text-3xl sm:text-4xl lg:text-[42px] text-[var(--text-primary)] tracking-tight"
              >
                About
              </TitleReveal>
              <BlurReveal
                as="p"
                waitForPreloader
                delay={0.08}
                className="text-[15.5px] sm:text-[17px] text-[var(--text-muted)] leading-relaxed font-normal"
              >
                AIR Lab, the artificial intelligence research lab at NED University, turns cutting-edge research into production-ready systems. We build models, fine-tune and optimize open-source ones to run on local hardware, and gather the data to teach them Pakistan’s languages and realities.
              </BlurReveal>
              <BlurReveal
                as="p"
                waitForPreloader
                delay={0.18}
                className="text-[15.5px] sm:text-[17px] text-[var(--text-muted)] leading-relaxed font-normal"
              >
                Our work spans cybersecurity and adversarial AI, small language models, computer vision, natural language processing, speech-based agents, and agentic AI. We don’t stop at papers and prototypes. We engineer, test, and deploy systems that people and institutions can use. Every project begins with one question: what do the people of Pakistan need?
              </BlurReveal>
            </div>
          </div>
        </motion.section>

        {/* ── ROW 2: VISION (Soft Lavender Band — Left: Header + Content | Right: Diagram) ── */}
        <motion.section
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="group/row relative w-full bg-[var(--bg-surface)] text-[var(--text-primary)] py-14 sm:py-20 border-b border-[var(--border-hairline)]"
        >
          <SpineNode tone="lavender" />
          <div className="max-w-[1240px] mx-auto px-6 sm:px-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center">
            <div className="md:text-right md:pr-4 space-y-4">
              <TitleReveal
                as="h2"
                hoverColor="var(--accent-orange)"
                className="font-head font-extrabold text-3xl sm:text-4xl lg:text-[42px] text-[var(--text-primary)] tracking-tight"
              >
                Vision
              </TitleReveal>
              <BlurReveal
                as="p"
                delay={0.1}
                className="text-[16px] sm:text-[18px] text-[var(--text-muted)] leading-relaxed font-normal"
              >
                To make Pakistan a builder of AI, not just a consumer of it, with solutions designed around our people, our languages, and our values.
              </BlurReveal>
            </div>

            <div className="md:pl-4">
              <VisionOrbitVisual />
            </div>
          </div>
        </motion.section>

        {/* ── ROW 3: MISSION (Deep Royal Violet Band — Left: Diagram | Right: Header + Content) ── */}
        <motion.section
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="group/row relative w-full bg-gradient-to-br from-[#10002B] via-[#240046] to-[#3C096C] text-white py-14 sm:py-20 overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/4 w-[380px] h-[380px] rounded-full bg-[#C77DFF]/15 blur-3xl"
          />
          <SpineNode tone="dark" />
          <div className="relative z-10 max-w-[1240px] mx-auto px-6 sm:px-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center">
            <div className="md:pr-4 order-2 md:order-1">
              <MissionConvergenceVisual />
            </div>

            <div className="md:pl-4 text-left space-y-4 order-1 md:order-2">
              <TitleReveal
                as="h2"
                hoverColor="#C77DFF"
                className="font-head font-extrabold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight"
              >
                Mission
              </TitleReveal>
              <BlurReveal
                as="p"
                delay={0.1}
                className="text-[16px] sm:text-[18px] text-white/90 leading-relaxed font-normal"
              >
                To conduct cutting-edge AI research and turn it into secure, production-ready systems built around the languages, data, and needs of the people of Pakistan, while training the next generation of AI researchers and engineers.
              </BlurReveal>
            </div>
          </div>
        </motion.section>

        {/* ── ROW 4: AIMS (Crisp White Band — Left: Header + Cards | Right: Diagram) ── */}
        <motion.section
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="group/row relative w-full bg-[var(--bg-page)] text-[var(--text-primary)] py-14 sm:py-20 border-b border-[var(--border-hairline)]"
        >
          <SpineNode tone="light" />
          <div className="max-w-[1240px] mx-auto px-6 sm:px-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center">
            <div className="md:pr-4 space-y-5 text-left">
              <TitleReveal
                as="h2"
                hoverColor="var(--accent-orange)"
                className="font-head font-extrabold text-3xl sm:text-4xl lg:text-[42px] text-[var(--text-primary)] tracking-tight md:text-right"
              >
                Aims
              </TitleReveal>
              <div className="space-y-3">
                {AIMS.map((aim, idx) => (
                  <OptimizedTiltCard
                    key={aim}
                    className="group w-full text-left p-4 sm:p-5 rounded-none border bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:bg-[var(--ink-dark)] hover:border-[var(--ink-dark)] hover:text-white hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 flex items-start gap-3"
                  >
                    <span className="w-2 h-2 rounded-full mt-2 shrink-0 bg-[var(--accent-orange)] group-hover:bg-[#C77DFF] group-hover:scale-125 transition-all duration-300" />
                    <BlurReveal
                      as="span"
                      delay={idx * 0.06}
                      className="text-[14.5px] sm:text-[15.5px] leading-relaxed font-normal text-[var(--text-muted)] group-hover:text-white transition-colors duration-300"
                    >
                      {aim}
                    </BlurReveal>
                  </OptimizedTiltCard>
                ))}
              </div>
            </div>

            <div className="md:pl-4">
              <AimsTargetVisual />
            </div>
          </div>
        </motion.section>

        {/* ── ROW 5: OBJECTIVES (Soft Lavender Band — Left: Diagram | Right: Header + Compact 2-Column Grid) ── */}
        <motion.section
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="group/row relative w-full bg-[var(--bg-surface)] text-[var(--text-primary)] py-14 sm:py-20"
        >
          <SpineNode tone="lavender" />
          <div className="max-w-[1240px] mx-auto px-6 sm:px-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center">
            <div className="md:pr-4 order-2 md:order-1">
              <ObjectivesMatrixVisual />
            </div>

            <div className="md:pl-4 space-y-4 text-left order-1 md:order-2">
              <TitleReveal
                as="h2"
                hoverColor="var(--accent-orange)"
                className="font-head font-extrabold text-3xl sm:text-4xl lg:text-[42px] text-[var(--text-primary)] tracking-tight"
              >
                Objectives
              </TitleReveal>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {OBJECTIVES.map((obj, idx) => (
                  <OptimizedTiltCard
                    key={obj}
                    className="group w-full h-full text-left p-3.5 sm:p-4 rounded-none border bg-white text-[var(--text-primary)] border-[var(--border-hairline)] hover:bg-[var(--ink-dark)] hover:border-[var(--ink-dark)] hover:text-white hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 flex items-start gap-2.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 bg-[var(--accent-orange)] group-hover:bg-[#C77DFF] group-hover:scale-125 transition-all duration-300" />
                    <BlurReveal
                      as="span"
                      delay={idx * 0.04}
                      className="text-[13px] sm:text-[13.5px] leading-snug font-normal text-[var(--text-muted)] group-hover:text-white transition-colors duration-300"
                    >
                      {obj}
                    </BlurReveal>
                  </OptimizedTiltCard>
                ))}
              </div>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  )
}
