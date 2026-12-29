import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { pauseScroll } from '../lib/motion'
import { vacancyLoaded } from '../lib/vacancy'
import ApplyForm from './ApplyForm'

/** The form over the current page. It stays there once opened, so closing it does not lose what was typed. */
export default function ApplyDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const sent = useRef(false)
  const pressedOutside = useRef(false)
  const [opened, setOpened] = useState(false)
  const [round, setRound] = useState(0)

  useEffect(() => {
    const dialog = ref.current
    if (!open || !dialog) return
    setOpened(true)
    // If the lab's settings could not be loaded before, a new form asks for them again.
    if (!vacancyLoaded()) setRound((r) => r + 1)
    dialog.showModal()
    pauseScroll(true)
    return () => {
      pauseScroll(false)
      dialog.close()
      // A sent application starts a new form next time.
      if (sent.current) setRound((r) => r + 1)
      sent.current = false
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      className="apply-dialog"
      aria-labelledby="apply-title"
      onClose={onClose}
      // A press and release outside closes it. Dragging a text selection out of the form does not.
      onPointerDown={(e) => { pressedOutside.current = e.target === ref.current }}
      onClick={(e) => pressedOutside.current && e.target === ref.current && onClose()}
    >
      <div className="apply-head">
        <img src="/air-lab-mark.png" alt="" width="34" height="34" />
        <p><strong>AIR Lab</strong>NED University, CSIT</p>
        <h2 id="apply-title">Application form</h2>
        <button type="button" onClick={onClose} aria-label="Close"><X aria-hidden="true" /></button>
      </div>
      {opened && <ApplyForm key={round} onClose={onClose} onSent={() => { sent.current = true }} />}
    </dialog>
  )
}
