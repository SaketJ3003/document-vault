import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Button, type Look } from './Button';
import { closeDialog, Dialog } from './ui/Dialog';
import { ErrorText } from './ui/ErrorText';

type Props = {
  label: string;
  look: Look;
  className?: string;
  question: string;
  text: string;
  confirm: string;
  /** The words on the button while it works. */
  working: string;
  keep: string;
  action: () => Promise<unknown>;
};

/** A button that asks before it does something that cannot be undone. */
export function ConfirmButton({ label, look, className, question, text, confirm, working, keep, action }: Props) {
  const [asking, setAsking] = useState(false);
  const running = useMutation({ mutationFn: action });

  return (
    <>
      <Button look={look} onClick={() => setAsking(true)} className={className}>
        {label}
      </Button>
      {asking && (
        <Dialog title={question} onClose={() => setAsking(false)}>
          <p>{text}</p>
          {running.isError && <ErrorText>That did not work. Check your connection, then try again.</ErrorText>}
          <div className="flex flex-wrap gap-2">
            <Button loading={running.isPending && working} onClick={() => running.mutate()}>
              {confirm}
            </Button>
            <Button look="second" onClick={closeDialog}>
              {keep}
            </Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
