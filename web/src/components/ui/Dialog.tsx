import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Icon } from './Icon';

type Props = {
  title: string;
  /** Called after it has closed, in whatever way. The parent then stops showing it. */
  onClose: () => void;
  children: ReactNode;
};

/**
 * For any button inside a panel: closes the panel it is in. The browser then gives the keyboard focus back to the
 * button that opened it.
 */
export function closeDialog(event: { currentTarget: Element }) {
  event.currentTarget.closest('dialog')?.close();
}

/** A panel in the middle of the screen. On phones it comes up from the bottom. */
export function Dialog({ title, onClose, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(event) => {
        // Only a click beside the panel lands on the dialog itself.
        if (event.target === event.currentTarget) {
          closeDialog(event);
        }
      }}
      aria-labelledby={titleId}
      className="mx-0 mt-auto mb-0 max-h-[94dvh] w-full max-w-none rounded-t-card bg-panel text-ink transition duration-200 backdrop:bg-black/50 starting:translate-y-10 starting:opacity-0 sm:m-auto sm:w-[34rem] sm:rounded-card"
    >
      <div className="grid gap-6 px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="min-w-0 pt-1.5 text-[1.625rem] leading-tight font-semibold tracking-tight break-words">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={closeDialog}
            className="-mr-1.5 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-teal transition duration-150 hover:bg-wash active:scale-95"
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
