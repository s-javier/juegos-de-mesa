import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const modal = ref.current!
    const opener = document.activeElement
    modal.showModal()
    return () => {
      modal.close()
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
      aria-labelledby="modal-title"
    >
      <section className="popup">
        <div className="flex items-center justify-between gap-3">
          <h2 id="modal-title">{title}</h2>
          <button className="icon-button" onClick={close} aria-label="Cerrar">
            <X />
          </button>
        </div>
        <div className="contents-scroll">{children}</div>
      </section>
    </dialog>
  )
}
