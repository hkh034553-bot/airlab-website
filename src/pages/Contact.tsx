import ContactSection from '../components/ContactSection'
import PageHeaderBanner from '@/components/ui/PageHeaderBanner'

export default function Contact() {
  return (
    <div className="min-h-screen pb-28 relative font-sans text-[var(--text-primary)]">
      <PageHeaderBanner
        title="Contact AIR Lab"
        description="Connect with our researchers for collaborations, inquiries, and academic partnerships."
      />

      <div className="pt-10 sm:pt-12 px-4 sm:px-8 max-w-[1240px] mx-auto">
        <ContactSection />
      </div>
    </div>
  )
}
