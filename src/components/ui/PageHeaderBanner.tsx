import TitleReveal from './TitleReveal'
import BlurReveal from './blur-reveal'

interface PageHeaderBannerProps {
  title: string
  description?: string
  maxWidthClass?: string
}

/**
 * Compact dark-band header banner displayed at the top of content pages.
 */
export default function PageHeaderBanner({
  title,
  description,
  maxWidthClass = 'max-w-[1240px]',
}: PageHeaderBannerProps) {
  return (
    <div className="w-full bg-[var(--ink-dark)] text-white relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-[380px] h-[380px] rounded-full bg-[#7B2CBF]/25 blur-3xl"
      />
      <header
        className={`relative z-10 pt-10 sm:pt-14 pb-8 sm:pb-11 px-4 sm:px-8 ${maxWidthClass} mx-auto text-left`}
      >
        <TitleReveal
          as="h1"
          waitForPreloader
          hoverColor="#C77DFF"
          className="font-head font-extrabold text-3xl sm:text-4xl lg:text-[44px] text-white tracking-tight mb-2"
        >
          {title}
        </TitleReveal>

        {description && (
          <BlurReveal
            as="p"
            waitForPreloader
            delay={0.1}
            className="text-sm sm:text-lg text-white/80 leading-snug font-normal max-w-3xl"
          >
            {description}
          </BlurReveal>
        )}
      </header>
    </div>
  )
}
