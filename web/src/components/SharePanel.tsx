import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { createLink, type VaultDocument } from '../lib/api';
import { plural } from '../lib/format';
import { Button } from './Button';
import { closeDialog, Dialog } from './ui/Dialog';
import { ErrorText } from './ui/ErrorText';
import { Choices, fieldClass, Stepper, Switch, TextField } from './ui/fields';

const TIMES = [
  { value: 1, label: '1 hour' },
  { value: 24, label: '1 day' },
  { value: 24 * 7, label: '7 days' },
  { value: 24 * 30, label: '30 days' },
];
const SHORTEST_PASSWORD = 6;

/** Creates a share link: first the choices, then the finished link. */
export function SharePanel({ document, onClose }: { document: VaultDocument; onClose: () => void }) {
  const [created, setCreated] = useState<{ url: string; hasPassword: boolean }>();

  return (
    <Dialog live title={created ? 'Your link is ready' : `Share ${document.name}`} onClose={onClose}>
      {created ? (
        <FinishedLink {...created} />
      ) : (
        <LinkForm documentId={document.id} onCreated={setCreated} />
      )}
    </Dialog>
  );
}

type LinkFormProps = { documentId: string; onCreated: (link: { url: string; hasPassword: boolean }) => void };

function LinkForm({ documentId, onCreated }: LinkFormProps) {
  const [hours, setHours] = useState(24);
  const [downloads, setDownloads] = useState(1);
  const [usesPassword, setUsesPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [tried, setTried] = useState(false);
  const queryClient = useQueryClient();
  const creating = useMutation({
    mutationFn: () =>
      createLink(documentId, {
        expiresInHours: hours,
        maxDownloads: downloads,
        password: usesPassword ? password : undefined,
      }),
    onSuccess: ({ url }) => {
      onCreated({ url, hasPassword: usesPassword });
      return queryClient.invalidateQueries({ queryKey: ['links'] });
    },
  });
  const passwordTooShort = usesPassword && password.length < SHORTEST_PASSWORD;
  const time = TIMES.find(({ value }) => value === hours)?.label;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (!passwordTooShort && downloads > 0) {
          creating.mutate();
        }
      }}
      className="grid gap-5"
    >
      <Choices legend="Closes after" equal options={TIMES} value={hours} onChange={setHours} />
      <Stepper label="Downloads allowed" value={downloads} min={1} max={100} onChange={setDownloads} />
      <div className="grid gap-3">
        <Switch
          label="Ask for a password"
          hint={usesPassword ? undefined : 'Without one, anyone who has the link can download.'}
          checked={usesPassword}
          onChange={setUsesPassword}
        />
        {usesPassword && (
          <TextField
            label="Password for this link"
            autoFocus
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={100}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={tried && passwordTooShort ? `Use at least ${SHORTEST_PASSWORD} characters.` : undefined}
            hint="Note it now, because it is not shown again."
          />
        )}
      </div>
      <p aria-live="polite" className="rounded-[10px] bg-sheet px-3 py-2.5 text-sm font-semibold text-balance text-sheet-ink">
        {downloads > 0
          ? `Closes after ${time} or ${plural(downloads, 'download')}, whichever comes first.`
          : 'Allow at least 1 download.'}
      </p>
      {creating.isError && <ErrorText>The link was not created. Check your connection, then try again.</ErrorText>}
      <Button type="submit" className="sm:min-h-10" loading={creating.isPending && 'Creating link…'}>
        Create link
      </Button>
    </form>
  );
}

function FinishedLink({ url, hasPassword }: { url: string; hasPassword: boolean }) {
  const address = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState<'not yet' | 'yes' | 'failed'>('not yet');

  /** Some browsers only allow copying after a click. The button below is there for them. */
  useEffect(() => {
    navigator.clipboard?.writeText(url).then(
      () => setCopied('yes'),
      () => undefined,
    );
  }, [url]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied('yes');
    } catch {
      // Selecting the address makes it easy to copy by hand.
      setCopied('failed');
      address.current?.select();
    }
  }

  return (
    <div className="grid gap-4">
      <p>
        We do not keep the full address, so it is shown only once.
        {hasPassword && ' Send the password separately.'}
      </p>
      <input
        ref={address}
        readOnly
        aria-label="Share link"
        value={url}
        onFocus={(event) => event.target.select()}
        className={`${fieldClass} text-ellipsis`}
      />
      <div className="flex gap-2">
        <Button autoFocus className="flex-1" onClick={copy}>
          {copied === 'yes' ? 'Copy again' : 'Copy link'}
        </Button>
        <Button look="second" onClick={closeDialog}>
          Done
        </Button>
      </div>
      <p role="status" className="min-h-[1.4em] font-semibold">
        {copied === 'yes' && 'Link copied. You can paste it now.'}
        {copied === 'failed' && 'Your browser did not allow copying. The address is selected, so copy it by hand.'}
      </p>
    </div>
  );
}
