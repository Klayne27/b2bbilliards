import { useEffect, useRef } from 'react';

// A panel that slides over the page: pinned to the bottom on phones, centred on larger screens.
// Built on the browser's own <dialog>, which traps focus and closes on Escape without extra code.
export default function Sheet({ open, onClose, title, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      // A click on the dimmed area outside the panel lands on the <dialog> element itself.
      onClick={(event) => event.target === ref.current && onClose()}
      aria-label={title}
      className="mx-0 mb-0 mt-auto max-h-[90dvh] w-full max-w-none overflow-y-auto rounded-t-2xl border border-line bg-surface text-text backdrop:bg-bg/80 md:m-auto md:max-w-lg md:rounded-2xl"
    >
      {open && (
        <div className="p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="label text-muted">{title}</h2>
            <button type="button" onClick={onClose} className="label min-h-11 px-2 text-muted hover:text-text">
              Close
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
