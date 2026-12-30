import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Folder } from '../Folder';
import { Icon } from './Icon';

type Props = {
  title: string;
  /** Orange, only for sharing. */
  live?: boolean;
  /** Set while something is being sent, so the window stays until it is done. */
  busy?: boolean;
  /** Called after it has closed, in whatever way. The parent then stops showing it. */
  onClose: () => void;
  children: ReactNode;
};

/**
 * For any button inside a window: closes the window it is in. The browser then gives the keyboard focus back to the
 * button that opened it.
 */
export function closeDialog(event: { currentTarget: Element }) {
  event.currentTarget.closest('dialog')?.close();
}

/** A window that looks like a folder. The browser keeps the keyboard inside it and closes it with Escape. */
export function Dialog({ title, live = false, busy = false, onClose, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onCancel={(event) => {
        // Choosing no file also sends a "cancel" event, which must not count here.
        if (busy && event.target === event.currentTarget) event.preventDefault();
      }}
      onClick={(event) => {
        // Only a click beside the window lands on the dialog itself.
        if (!busy && event.target === event.currentTarget) closeDialog(event);
      }}
      aria-labelledby={titleId}
      className="m-auto max-h-[calc(100dvh-20px)] w-[calc(100%-20px)] max-w-[420px] bg-transparent text-left text-[15px] font-normal backdrop:bg-[rgb(13_19_48/0.62)]"
    >
      <Folder live={live} front="grid gap-5 p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="line-clamp-2 min-w-0 pt-1.5 text-[22px] leading-[1.15] font-bold tracking-[-0.02em] break-words">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            disabled={busy}
            onClick={closeDialog}
            className="-mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-[10px] transition-colors duration-150 hover:bg-ink/10 active:bg-ink/20 disabled:opacity-40 sm:size-9"
          >
            <Icon name="close" className="size-4.5" />
          </button>
        </div>
        {children}
      </Folder>
    </dialog>
  );
}
