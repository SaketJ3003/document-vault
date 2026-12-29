import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { createLink } from '../lib/api';
import { useMe } from '../lib/useMe';
import { Button } from './Button';

const EXPIRY_OPTIONS = [
  { hours: 1, label: '1 hour' },
  { hours: 24, label: '1 day' },
  { hours: 24 * 7, label: '7 days' },
  { hours: 24 * 30, label: '30 days' },
];

const field = 'mt-1 min-h-12 w-full rounded-xl border border-line bg-page px-4';

export function NewLinkDialog({ documentId, onClose }: { documentId: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [expiresInHours, setExpiresInHours] = useState(24);
  const [maxDownloads, setMaxDownloads] = useState('1');
  const [password, setPassword] = useState('');
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const creating = useMutation({
    mutationFn: () =>
      createLink(documentId, {
        expiresInHours,
        maxDownloads: Number(maxDownloads),
        password: password || undefined,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['links'] }),
  });

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="link-title"
      className="m-auto w-[min(28rem,calc(100%-2.5rem))] rounded-3xl bg-panel p-8 text-ink backdrop:bg-black/50"
    >
      {creating.data ? (
        <CreatedLink url={creating.data.url} onDone={() => dialog.current?.close()} />
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            creating.mutate();
          }}
          className="grid gap-5"
        >
          <h2 id="link-title" className="text-2xl font-medium">
            Create a link
          </h2>
          <label>
            Stops working after
            <select
              value={expiresInHours}
              onChange={(event) => setExpiresInHours(Number(event.target.value))}
              className={field}
            >
              {EXPIRY_OPTIONS.map(({ hours, label }) => (
                <option key={hours} value={hours}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Downloads allowed
            <input
              type="number"
              required
              min={1}
              max={100}
              value={maxDownloads}
              onChange={(event) => setMaxDownloads(event.target.value)}
              className={field}
            />
          </label>
          <label>
            Password (optional)
            <input
              type="text"
              autoComplete="off"
              minLength={6}
              maxLength={100}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={field}
            />
          </label>
          <p className="text-soft">
            {password
              ? 'Note the password now, because it is not shown again. Send it separately from the link.'
              : 'Without a password, anyone who has the link can download the file until it runs out.'}
          </p>
          {me?.isDemo && <p className="text-soft">Demo links end together with your demo.</p>}
          {creating.isError && <p role="alert">Link not created: {creating.error.message}</p>}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={creating.isPending}>
              {creating.isPending ? 'Creating…' : 'Create link'}
            </Button>
            <Button look="quiet" onClick={() => dialog.current?.close()}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </dialog>
  );
}

function CreatedLink({ url, onDone }: { url: string; onDone: () => void }) {
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no');

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied('yes');
    } catch {
      setCopied('failed'); // some browsers refuse; the address can still be selected by hand
    }
  }

  return (
    <div className="grid gap-5">
      <h2 id="link-title" className="text-2xl font-medium">
        Copy your link now
      </h2>
      <p>For safety we do not keep the full address, so it is shown only once.</p>
      <input
        readOnly
        aria-label="Share link"
        value={url}
        onFocus={(event) => event.target.select()}
        className={field}
      />
      <p role="status" className="empty:hidden">
        {copied === 'yes' && 'Link copied'}
        {copied === 'failed' && 'Could not copy. Select the address and copy it yourself.'}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={copy}>Copy link</Button>
        <Button look="quiet" onClick={onDone}>
          Done
        </Button>
      </div>
    </div>
  );
}
