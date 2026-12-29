import { useMutation } from '@tanstack/react-query';
import { useId, useRef } from 'react';
import { Button } from './Button';

type Props = {
  label: string;
  className: string;
  question: string;
  text: string;
  confirm: string;
  keep: string;
  action: () => Promise<unknown>;
};

/** A button that asks before it does something that cannot be undone. */
export function ConfirmButton({ label, className, question, text, confirm, keep, action }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const running = useMutation({ mutationFn: action });

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className={className}>
        {label}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-[min(26rem,calc(100%-2.5rem))] rounded-3xl bg-panel p-8 text-ink backdrop:bg-black/50"
      >
        <h2 id={titleId} className="text-2xl font-medium break-words">
          {question}
        </h2>
        <p className="mt-3 text-soft">{text}</p>
        {running.isError && (
          <p role="alert" className="mt-3">
            That did not work: {running.error.message}. Please try again.
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button disabled={running.isPending} onClick={() => running.mutate()}>
            {running.isPending ? 'Please wait…' : confirm}
          </Button>
          <Button look="quiet" onClick={() => dialog.current?.close()}>
            {keep}
          </Button>
        </div>
      </dialog>
    </>
  );
}
