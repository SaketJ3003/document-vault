import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Trunk } from './art/Trunk';
import { Button } from './Button';
import { closeDialog, Dialog } from './ui/Dialog';

type Props = { onFiles: (files: File[]) => void; className?: string };

/** Lets somebody choose files. More than one is fine. */
export function AddDocument({ onFiles, className }: Props) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={input}
        id="file-input"
        type="file"
        multiple
        hidden
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={(event) => {
          onFiles([...(event.target.files ?? [])]);
          event.target.value = ''; // so the same file can be chosen again
        }}
      />
      <Button icon="plus" className={className} onClick={() => input.current?.click()}>
        Add document
      </Button>
    </>
  );
}

/** The same button in the demo. It explains why uploading is not possible there. */
export function AddDocumentInDemo({ className }: { className?: string }) {
  const [explaining, setExplaining] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <Button icon="plus" className={className} onClick={() => setExplaining(true)}>
        Add document
      </Button>
      {explaining && (
        <Dialog title="Sign in to add your own papers" onClose={() => setExplaining(false)}>
          <div className="flex items-center gap-6">
            <Trunk papers={['BILL', 'INSURANCE']} className="w-32 shrink-0 sm:w-36" />
            <p className="text-soft">
              The demo is only for looking around, so nothing can be uploaded here. With a Google account you get
              your own trunk with 50 MB of space.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => navigate('/login')}>Sign in</Button>
            <Button look="quiet" onClick={closeDialog}>
              Stay in the demo
            </Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
