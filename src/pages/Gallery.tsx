import { useState, useEffect, useMemo, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Sparkles,
  ArrowLeft,
} from 'lucide-react'
import type { GalleryItem, PerformerItem } from '../types/data'
import { extractPerformerPhotos, normalizeDbPerformers } from '../lib/performers'
import { fetchCollection, readCachedCollection } from '../lib/contentFetch'
import PageHeaderBanner from '@/components/ui/PageHeaderBanner'
import OptimizedTiltCard from '@/components/ui/optimized-tilt-card'
import { GalleryShowcase } from '@/components/ui/gallery-showcase'
import {
  GallerySectionsIntro,
  type GallerySectionPreview,
} from '@/components/ui/gallery-sections-intro'

type GalleryCategory = 'Events' | 'Session' | 'Mentoring' | 'Lab'
type GallerySectionId = GalleryCategory | 'Performer of the Month' | 'All'
type GalleryCardBadge = GalleryCategory | 'Performer of the Month'

const SECTION_META: Record<
  Exclude<GallerySectionId, 'All'>,
  { label: string; description: string }
> = {
  Events: {
    label: 'Events',
    description: 'Campus visits, conferences, ceremonies, and major AIR Lab milestones.',
  },
  Session: {
    label: 'Sessions',
    description: 'Hands-on workshops, research sprints, and student technical sessions.',
  },
  Mentoring: {
    label: 'Mentoring',
    description: 'Academic reviews, research syncs, and faculty-student mentorship.',
  },
  Lab: {
    label: 'Lab Life',
    description: 'Inside AIR Lab workstations, hardware setups, and daily collaboration.',
  },
  'Performer of the Month': {
    label: 'Performer of the Month',
    description: 'Spotlight celebrations honoring monthly research excellence.',
  },
}

const SECTION_ORDER: Array<Exclude<GallerySectionId, 'All'>> = [
  'Events',
  'Session',
  'Mentoring',
  'Lab',
  'Performer of the Month',
]

const BENTO_SPANS = [
  'sm:col-span-2',
  'sm:col-span-1',
  'sm:col-span-1',
  'sm:col-span-2',
  'sm:col-span-1',
  'sm:col-span-1',
  'sm:col-span-1',
] as const

interface GalleryPhotoCard {
  key: string
  title: string
  cat: GalleryCardBadge
  date?: string
  caption: string
  description?: string
  url: string
  span?: string
}

function normalizeGalleryCategory(cat?: string, title?: string): GalleryCategory {
  const c = (cat || '').trim().toLowerCase()
  const t = (title || '').trim().toLowerCase()
  if (
    c === 'events' ||
    c === 'event' ||
    c === 'visit' ||
    c.includes('event') ||
    c.includes('visit') ||
    c.includes('campus') ||
    c.includes('ceremony') ||
    c.includes('performer')
  ) {
    return 'Events'
  }
  if (c === 'session' || c.includes('session') || c.includes('sprint') || c.includes('student')) {
    return 'Session'
  }
  if (
    c === 'mentoring' ||
    c.includes('mentor') ||
    c.includes('academic') ||
    c.includes('review') ||
    c.includes('sync') ||
    t.includes('mentor') ||
    t.includes('review') ||
    t.includes('sync')
  ) {
    return 'Mentoring'
  }
  if (c === 'laboratory' || c.includes('lab') || c.includes('compute') || c.includes('hardware')) {
    return 'Lab'
  }
  return 'Lab'
}

function expandGalleryItems(items: GalleryItem[]): GalleryPhotoCard[] {
  const cards: GalleryPhotoCard[] = []
  for (const item of items) {
    const cat = normalizeGalleryCategory(item.cat, item.title)
    const rawPhotos =
      Array.isArray(item.images) && item.images.length > 0
        ? item.images
        : item.url
          ? [item.url]
          : []

    const normalized = rawPhotos
      .map(entry => {
        if (typeof entry === 'string') {
          return { url: entry.trim(), caption: '' }
        }
        if (entry && typeof entry === 'object' && typeof entry.url === 'string') {
          return { url: entry.url.trim(), caption: (entry.caption || '').trim() }
        }
        return null
      })
      .filter((p): p is { url: string; caption: string } => Boolean(p && p.url))

    normalized.forEach((photo, idx) => {
      const eventDesc = (item.desc || '').trim()
      cards.push({
        key: `${item._id || item.id}-${idx}`,
        title: item.title,
        cat,
        date: item.date,
        caption: photo.caption || eventDesc,
        description: photo.caption && eventDesc && photo.caption !== eventDesc ? eventDesc : undefined,
        url: photo.url,
        span: normalized.length === 1 ? item.span : undefined,
      })
    })
  }
  return cards
}

function expandPerformerItems(performers: PerformerItem[]): GalleryPhotoCard[] {
  const cards: GalleryPhotoCard[] = []
  const seenUrls = new Set<string>()

  performers.forEach((p, pIdx) => {
    const photos = extractPerformerPhotos(p)
    const displayTitle = p.month ? `${p.name} — ${p.month}` : p.name
    const awardTitle = (p.title || '').trim()
    const achievement = (p.achievement || '').trim()

    photos.forEach((photo, idx) => {
      if (seenUrls.has(photo.url)) return
      seenUrls.add(photo.url)

      const caption = (photo.caption || '').trim() || awardTitle || achievement
      const description = achievement && achievement !== caption ? achievement : undefined

      cards.push({
        key: `pom-${p._id || p.id || pIdx}-${idx}`,
        title: displayTitle,
        cat: 'Performer of the Month',
        date: p.month,
        caption,
        description,
        url: photo.url,
      })
    })
  })

  return cards
}

export default function Gallery() {
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(() =>
    readCachedCollection<GalleryItem>('gallery')
  )
  const [performersList, setPerformersList] = useState<PerformerItem[]>(() =>
    normalizeDbPerformers(readCachedCollection<PerformerItem>('performers'))
  )
  const [loading, setLoading] = useState<boolean>(
    () =>
      readCachedCollection<GalleryItem>('gallery').length === 0 &&
      readCachedCollection<PerformerItem>('performers').length === 0
  )
  // null = Animated Gallery Sections Lobby; string = viewing a specific populated section (or 'All')
  const [activeSection, setActiveSection] = useState<GallerySectionId | null>(null)
  const [viewMode, setViewMode] = useState<'showcase' | 'grid'>('showcase')
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [loadedKeys, setLoadedKeys] = useState<Record<string, boolean>>({})

  useEffect(() => {
    let active = true
    Promise.all([
      fetchCollection<GalleryItem>('gallery'),
      fetchCollection<PerformerItem>('performers'),
    ])
      .then(([galleryRes, performersRes]) => {
        if (!active) return
        if (galleryRes) {
          setGalleryItems(galleryRes)
        }
        if (performersRes) {
          setPerformersList(normalizeDbPerformers(performersRes))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Deduplicate photos across gallery + performers so no image repeats
  const allCards = useMemo(() => {
    const galleryExpanded = expandGalleryItems(galleryItems)
    const performerExpanded = expandPerformerItems(performersList)
    const seen = new Set<string>()
    const combined: GalleryPhotoCard[] = []

    for (const card of [...galleryExpanded, ...performerExpanded]) {
      const normalizedUrl = card.url.trim().toLowerCase()
      if (seen.has(normalizedUrl)) continue
      seen.add(normalizedUrl)
      combined.push(card)
    }
    return combined
  }, [galleryItems, performersList])

  // Group into non-empty sections only (empty sections are discarded)
  const populatedSections = useMemo<GallerySectionPreview[]>(() => {
    const grouped = new Map<Exclude<GallerySectionId, 'All'>, GalleryPhotoCard[]>()
    for (const card of allCards) {
      const list = grouped.get(card.cat) ?? []
      list.push(card)
      grouped.set(card.cat, list)
    }

    return SECTION_ORDER.filter(id => (grouped.get(id)?.length ?? 0) > 0).map(id => {
      const cards = grouped.get(id) ?? []
      return {
        id,
        label: SECTION_META[id].label,
        description: SECTION_META[id].description,
        count: cards.length,
        previewImages: cards.slice(0, 3).map(c => ({
          src: c.url,
          alt: c.caption || c.title,
        })),
      }
    })
  }, [allCards])

  const filteredCards = useMemo(() => {
    if (!activeSection || activeSection === 'All') return allCards
    return allCards.filter(card => card.cat === activeSection)
  }, [allCards, activeSection])

  const showcaseItems = useMemo(
    () =>
      filteredCards.slice(0, 10).map(card => ({
        key: card.key,
        src: card.url,
        alt: card.caption || card.title,
        title: card.title,
        category: card.cat,
        caption: card.caption,
        date: card.date,
      })),
    [filteredCards]
  )

  const handleSelectSection = useCallback((sectionId: GallerySectionId | null) => {
    setActiveSection(sectionId)
    setSelectedIndex(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const selectedCard = selectedIndex !== null ? filteredCards[selectedIndex] ?? null : null

  const goPrev = useCallback(() => {
    setSelectedIndex(prev => {
      if (prev === null || filteredCards.length <= 1) return prev
      return (prev - 1 + filteredCards.length) % filteredCards.length
    })
  }, [filteredCards.length])

  const goNext = useCallback(() => {
    setSelectedIndex(prev => {
      if (prev === null || filteredCards.length <= 1) return prev
      return (prev + 1) % filteredCards.length
    })
  }, [filteredCards.length])

  // Safe scroll lock & keyboard navigation for lightbox modal
  useEffect(() => {
    if (selectedIndex === null) return
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null)
      else if (e.key === 'ArrowLeft') goPrev()
      else if (e.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedIndex, goPrev, goNext])

  const activeSectionLabel =
    activeSection === 'All'
      ? 'All Gallery Photos'
      : activeSection
        ? SECTION_META[activeSection].label
        : ''

  const canShowShowcase =
    Boolean(activeSection) && !loading && showcaseItems.length > 0 && viewMode === 'showcase'

  return (
    <div className="min-h-screen pb-28 relative font-sans text-[var(--text-primary)]">
      <PageHeaderBanner
        title="Lab Gallery"
        description="Moments from workshops, research sprints, mentoring sessions, and lab milestones."
      />

      {loading ? (
        <div className="pt-12 px-4 sm:px-8 max-w-[1240px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[320px] sm:h-[360px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] animate-pulse"
            />
          ))}
        </div>
      ) : populatedSections.length === 0 ? (
        <div className="pt-12 px-4 sm:px-8 max-w-[1240px] mx-auto">
          <div className="text-center py-20 border border-dashed border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <p className="text-sm font-sans text-[var(--text-muted)]">
              No gallery photos published yet.
            </p>
          </div>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {activeSection === null ? (
            /* ── STAGE 1: ANIMATED GALLERY SECTIONS LOBBY ── */
            <GallerySectionsIntro
              key="sections-lobby"
              sections={populatedSections}
              totalPhotos={allCards.length}
              onSelectSection={id => handleSelectSection(id as GallerySectionId)}
              onViewAll={() => handleSelectSection('All')}
            />
          ) : (
            /* ── STAGE 2: INSIDE SELECTED SECTION ── */
            <motion.div
              key={`section-${activeSection}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Sticky Back + Populated Sections Switcher + View Mode Bar */}
              <div className="sticky top-[72px] z-30 w-full bg-[var(--bg-page)]/92 backdrop-blur-md border-b border-[var(--border-hairline)]">
                <div className="py-3 px-4 sm:px-8 max-w-[1240px] mx-auto flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleSelectSection(null)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--ink-dark)] text-[var(--text-primary)] hover:text-white border border-[var(--border-hairline)] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Sections</span>
                    </button>

                    {/* Only non-empty sections (+ All when multiple sections exist) */}
                    <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-2xs w-fit">
                      {populatedSections.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleSelectSection('All')}
                          className={`relative px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer select-none inline-flex items-center gap-1.5 ${
                            activeSection === 'All'
                              ? 'text-white'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {activeSection === 'All' && (
                            <motion.span
                              layoutId="galleryActiveSectionPill"
                              className="absolute inset-0 rounded-full bg-[var(--accent-orange)] shadow-xs"
                              transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                            />
                          )}
                          <span className="relative z-10">All</span>
                          <span
                            className={`relative z-10 text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none ${
                              activeSection === 'All'
                                ? 'bg-white/20 text-white'
                                : 'bg-[var(--border-hairline)]/60 text-[var(--text-muted)]'
                            }`}
                          >
                            {allCards.length}
                          </span>
                        </button>
                      )}

                      {populatedSections.map(sec => {
                        const isActive = activeSection === sec.id
                        return (
                          <button
                            key={sec.id}
                            type="button"
                            onClick={() => handleSelectSection(sec.id as GallerySectionId)}
                            className={`relative px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer select-none inline-flex items-center gap-1.5 ${
                              isActive
                                ? 'text-white'
                                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="galleryActiveSectionPill"
                                className="absolute inset-0 rounded-full bg-[var(--accent-orange)] shadow-xs"
                                transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                              />
                            )}
                            <span className="relative z-10">{sec.label}</span>
                            <span
                              className={`relative z-10 text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none ${
                                isActive
                                  ? 'bg-white/20 text-white'
                                  : 'bg-[var(--border-hairline)]/60 text-[var(--text-muted)]'
                              }`}
                            >
                              {sec.count}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Showcase / Grid View Toggle */}
                  {showcaseItems.length > 0 && (
                    <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
                      <button
                        type="button"
                        onClick={() => setViewMode('showcase')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          viewMode === 'showcase'
                            ? 'bg-[var(--ink-dark)] text-white shadow-2xs'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Showcase</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('grid')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          viewMode === 'grid'
                            ? 'bg-[var(--ink-dark)] text-white shadow-2xs'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <LayoutGrid className="w-3.5 h-3.5" />
                        <span>Grid</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Interactive 3D Fanned Spotlight Showcase */}
              {canShowShowcase && (
                <GalleryShowcase
                  key={`${activeSection}-${showcaseItems.length}`}
                  items={showcaseItems}
                  onOpenLightbox={idx => setSelectedIndex(idx)}
                />
              )}

              {/* Section Photo Grid */}
              <div className="pt-10 sm:pt-12 px-4 sm:px-8 max-w-[1240px] mx-auto">
                <div className="mb-6 flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <h2 className="font-head text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                    {activeSectionLabel}
                  </h2>
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    {filteredCards.length} {filteredCards.length === 1 ? 'photo' : 'photos'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 grid-flow-dense auto-rows-[300px] gap-6 text-left">
                  {filteredCards.map((card, i) => {
                    const isLoaded = Boolean(loadedKeys[card.key])
                    const isPriority = i < 4
                    return (
                      <div
                        key={card.key}
                        className={`${card.span || BENTO_SPANS[i % BENTO_SPANS.length]} h-full`}
                      >
                        <OptimizedTiltCard
                          onClick={() => setSelectedIndex(i)}
                          className="h-full rounded-none border border-[var(--border-hairline)] bg-[var(--bg-surface)] cursor-pointer shadow-sm hover:border-[var(--accent-orange)]/50 hover:shadow-lg transition-colors duration-300"
                          style={{ transitionDelay: `${i * 30}ms` }}
                        >
                          {!isLoaded && (
                            <div className="absolute inset-0 bg-[var(--surface-alt)] animate-pulse pointer-events-none" />
                          )}
                          <img
                            src={card.url}
                            alt={card.caption || card.title}
                            onLoad={() =>
                              setLoadedKeys(prev =>
                                prev[card.key] ? prev : { ...prev, [card.key]: true }
                              )
                            }
                            onError={() =>
                              setLoadedKeys(prev =>
                                prev[card.key] ? prev : { ...prev, [card.key]: true }
                              )
                            }
                            className={`w-full h-full object-cover group-hover:scale-105 transition-[transform,opacity] duration-500 ${
                              isLoaded ? 'opacity-100' : 'opacity-0'
                            }`}
                            loading={isPriority ? 'eager' : 'lazy'}
                            fetchPriority={isPriority ? 'high' : 'auto'}
                            decoding="async"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                          <div className="absolute top-4 left-4 pointer-events-none">
                            <span className="px-3 py-1 rounded-full bg-black/55 text-white text-[11px] font-semibold backdrop-blur-sm border border-white/15">
                              {card.cat}
                            </span>
                          </div>

                          <div className="absolute top-4 right-4 pointer-events-none">
                            <span className="p-2 rounded-full bg-black/60 text-white backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center shadow-xs">
                              <Maximize2 className="w-3.5 h-3.5" />
                            </span>
                          </div>

                          <div className="absolute bottom-5 left-5 right-5 pointer-events-none">
                            <h3 className="text-base sm:text-lg font-semibold font-head text-white leading-tight mb-1">
                              {card.title}
                            </h3>
                            {card.caption && (
                              <p className="text-xs text-white/80 line-clamp-1">{card.caption}</p>
                            )}
                          </div>
                        </OptimizedTiltCard>
                      </div>
                    )
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Lightbox Modal rendered via Portal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedCard && selectedIndex !== null && (
              <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-8">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSelectedIndex(null)}
                  className="absolute inset-0 bg-black/75 backdrop-blur-md"
                />

                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="relative max-w-4xl w-full bg-[var(--bg-surface-elevated)] border border-[var(--border-hairline)] rounded-none overflow-hidden shadow-2xl z-10 text-left"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(null)}
                    className="absolute top-5 right-5 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors z-20 cursor-pointer shadow-md"
                    aria-label="Close image modal"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="relative max-h-[65vh] w-full bg-black overflow-hidden flex items-center justify-center">
                    <img
                      src={selectedCard.url}
                      alt={selectedCard.caption || selectedCard.title}
                      className="w-full h-full object-contain max-h-[65vh]"
                    />

                    {filteredCards.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={goPrev}
                          aria-label="Previous photo"
                          className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center transition-colors cursor-pointer shadow-md"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={goNext}
                          aria-label="Next photo"
                          className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center transition-colors cursor-pointer shadow-md"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}
                  </div>

                  <div className="p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-orange)]/15 text-[var(--accent-orange)] text-[11px] font-semibold">
                          {selectedCard.cat}
                        </span>
                        {selectedCard.date && (
                          <span className="text-xs text-[var(--text-muted)]">{selectedCard.date}</span>
                        )}
                      </div>
                      {filteredCards.length > 1 && (
                        <span className="text-xs text-[var(--text-muted)]">
                          {selectedIndex + 1} / {filteredCards.length}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold font-head text-[var(--text-primary)] mb-2">
                      {selectedCard.title}
                    </h3>
                    {selectedCard.caption && (
                      <p
                        className={`text-sm leading-relaxed ${
                          selectedCard.description
                            ? 'text-[var(--text-primary)] font-medium'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {selectedCard.caption}
                      </p>
                    )}
                    {selectedCard.description && (
                      <p className="text-sm text-[var(--text-muted)] leading-relaxed mt-1.5">
                        {selectedCard.description}
                      </p>
                    )}
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  )
}
