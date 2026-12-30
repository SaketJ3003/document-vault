import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from './Button';
import { closeDialog, Dialog } from './ui/Dialog';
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
  const [asking, setAsking] = useState(false);
  const running = useMutation({ mutationFn: action });

  return (
    <>
      <Button look="text" icon={icon} onClick={() => setAsking(true)} className={className}>
        {label}
      </Button>
      {asking && (
        <Dialog title={question} onClose={() => setAsking(false)}>
          <p className="-mt-2 text-soft">{text}</p>
          {running.isError && (
            <p role="alert" className="font-medium">
              That did not work. Check your connection, then try again.
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button loading={running.isPending} onClick={() => running.mutate()}>
              {confirm}
            </Button>
            <Button look="quiet" onClick={closeDialog}>
              {keep}
            </Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
