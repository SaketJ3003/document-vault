import { useMutation } from '@tanstack/react-query';
import { useId, useRef } from 'react';
import { Button } from './Button';
import type { IconName } from './ui/Icon';

type Props = {
  label: string;
  icon?: IconName;
  className?: string;
  question: string;
  text: string;
  confirm: string;
  keep: string;
  action: () => Promise<unknown>;
};

/** A button that asks before it does something that cannot be undone. */
export function ConfirmButton({ label, icon, className, question, text, confirm, keep, action }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const running = useMutation({ mutationFn: action });

  return (
    <>
      <Button look="text" icon={icon} onClick={() => dialog.current?.showModal()} className={className}>
        {label}
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-[min(28rem,calc(100%-2.5rem))] rounded-card bg-panel p-7 text-ink backdrop:bg-black/50 sm:p-8"
      >
        <h2 id={titleId} className="text-[1.625rem] leading-tight font-semibold tracking-tight break-words">
          {question}
        </h2>
        <p className="mt-3 text-soft">{text}</p>
        {running.isError && (
          <p role="alert" className="mt-4 font-medium">
            That did not work. Check your connection, then try again.
          </p>
        )}
        <div className="mt-7 flex flex-wrap gap-3">
          <Button loading={running.isPending} onClick={() => running.mutate()}>
            {confirm}
          </Button>
          <Button look="quiet" onClick={() => dialog.current?.close()}>
            {keep}
          </Button>
        </div>
      </dialog>
    </>
  );
}
