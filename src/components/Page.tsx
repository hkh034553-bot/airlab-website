import { useEffect, type ReactNode } from 'react'
import { GLYPH_DOTS, glyphShape, type GlyphKey } from '../lib/dots'
import DotMorph from './DotMorph'
import Rise from './Rise'

export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | AIR Lab, NED University` : 'AIR Lab, NED University'
  }, [title])
}

/** The purple top of every inner page, with that page's picture in dots. */
export function PageHead({ title, intro, glyph, children }: { title: string; intro?: ReactNode; glyph: GlyphKey; children?: ReactNode }) {
  return (
    <header className="page-head on-deep field" data-deep-top>
      <div className="wrap">
        <div>
          {children}
          {title && <Rise key={title} as="h1">{title}</Rise>}
          {intro && <p className="page-intro">{intro}</p>}
        </div>
        <DotMorph shape={glyphShape(glyph)} count={GLYPH_DOTS} scatter />
      </div>
    </header>
  )
}

export function Page({ title, intro, glyph, children }: { title: string; intro?: ReactNode; glyph: GlyphKey; children: ReactNode }) {
  useTitle(title)
  return (
    <>
      <PageHead title={title} intro={intro} glyph={glyph} />
      <div className="wrap page-body">{children}</div>
    </>
  )
}

/** Shows the list once loaded, and says so plainly when there is nothing or something failed. */
export function Loaded<T>({ items, failed, empty, children }: { items: T[] | null; failed: boolean; empty: string; children: (items: T[]) => ReactNode }) {
  if (failed)
    return (
      <div className="note" role="alert">
        <p>This page could not be loaded. Check your connection and try again.</p>
        <button type="button" className="btn mt-4" onClick={() => window.location.reload()}>Try again</button>
      </div>
    )
  if (!items) return <p className="loading" role="status">Loading</p>
  return items.length ? children(items) : <p className="note">{empty}</p>
}
