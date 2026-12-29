import { useEffect, useRef, useState } from 'react'
import JumpNav from '../components/JumpNav'
import { Loaded, Page } from '../components/Page'
import type { Album } from '../content/normalize'
import { pauseScroll, revealImage } from '../lib/motion'
import { useGallery, usePerformers } from '../lib/collections'

function Viewer({ album, start, onClose }: { album: Album; start: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(start)
  const count = album.photos.length
  const step = (by: number) => setIndex((i) => (i + by + count) % count)

  useEffect(() => {
    ref.current?.showModal()
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    pauseScroll(true)
    return () => {
      document.body.style.overflow = overflow
      pauseScroll(false)
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className="viewer"
      aria-label={album.title}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
    >
      <div className="viewer-row">
        <strong>{album.title}</strong>
        <button type="button" onClick={() => ref.current?.close()}>Close</button>
      </div>
      <img src={album.photos[index]} alt={`${album.title}, photo ${index + 1} of ${count}`} />
      <div className="viewer-row">
        <button type="button" onClick={() => step(-1)}>Previous</button>
        <span aria-live="polite">{index + 1} of {count}</span>
        <button type="button" onClick={() => step(1)}>Next</button>
      </div>
    </dialog>
  )
}

const sectionId = (id: string) => `album-${id.replace(/\W+/g, '-')}`

export default function Gallery() {
  const { items, failed } = useGallery()
  const { items: performers } = usePerformers()
  const [open, setOpen] = useState<{ album: Album; start: number } | null>(null)

  const awards: Album = {
    id: 'performers',
    title: 'Performers of the month',
    description: '',
    photos: [...new Set(performers?.flatMap((m) => m.photos))],
  }

  return (
    <Page title="Gallery" glyph="gallery">
      <Loaded items={items} failed={failed} empty="No photos have been published yet.">
        {(stored) => {
          const albums = awards.photos.length ? [...stored, awards] : stored
          return (
            <>
              <JumpNav label="Gallery sections" sections={albums.map((a) => ({ id: sectionId(a.id), name: a.title }))} />
              <div className="stack">
                {albums.map((album) => (
                  <section key={album.id} id={sectionId(album.id)} tabIndex={-1}>
                    <h2 className="mb-8">{album.title}</h2>
                    {album.description && <p className="-mt-5 mb-8 text-[var(--muted)]">{album.description}</p>}
                    <div className="photos">
                      {album.photos.map((src, i) => (
                        <button key={src} type="button" onClick={() => setOpen({ album, start: i })}>
                          <img ref={revealImage} className="halftone" src={src} alt={`${album.title}, photo ${i + 1}`} loading="lazy" />
                        </button>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </>
          )
        }}
      </Loaded>
      {open && <Viewer {...open} onClose={() => setOpen(null)} />}
    </Page>
  )
}
