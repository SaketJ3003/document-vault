import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { createLink, type VaultDocument } from '../lib/api';
import { plural } from '../lib/format';
import { useMe } from '../lib/useMe';
import { PaperBoatScene } from './art/PaperBoatScene';
import { Button } from './Button';
import { Choices, Stepper, Switch, TextField } from './ui/fields';
import { Icon } from './ui/Icon';
import { Notice } from './ui/surfaces';

const TIMES = [
  { value: 1, label: '1 hour' },
  { value: 24, label: '1 day' },
  { value: 24 * 7, label: '7 days' },
  { value: 24 * 30, label: '30 days' },
];
const SHORTEST_PASSWORD = 6;

/** Creates a share link: first the choices, then the finished link. On phones it comes up from the bottom. */
export function SharePanel({ document, onClose }: { document: VaultDocument; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [created, setCreated] = useState<{ url: string; hasPassword: boolean }>();
  const close = () => dialog.current?.close();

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
          close();
        }
      }}
      aria-labelledby="share-title"
      className="mx-0 mt-auto mb-0 max-h-[94dvh] w-full max-w-none rounded-t-card bg-panel text-ink transition duration-200 backdrop:bg-black/50 starting:translate-y-10 starting:opacity-0 sm:m-auto sm:w-[34rem] sm:rounded-card"
    >
      <div className="grid gap-6 px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id="share-title" className="min-w-0 pt-1.5 text-[1.625rem] leading-tight font-semibold tracking-tight break-words">
            {created ? 'Copy your link now' : `Share “${document.name}”`}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={close}
            className="-mr-1.5 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-teal transition duration-150 hover:bg-wash active:scale-95"
          >
            <Icon name="close" />
          </button>
        </div>
        {created ? (
          <>
            <PaperBoatScene category={document.category} />
            <FinishedLink {...created} onDone={close} />
          </>
        ) : (
          <LinkForm documentId={document.id} onCreated={setCreated} />
        )}
      </div>
    </dialog>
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
  const { data: me } = useMe();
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
      className="grid gap-6"
    >
      <Choices legend="Closes after" look="tiles" options={TIMES} value={hours} onChange={setHours} />
      <Stepper label="Downloads allowed" value={downloads} min={1} max={100} onChange={setDownloads} />
      <div className="grid gap-4">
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
      <div aria-live="polite" className="rounded-[20px] bg-wash px-5 py-4">
        <p className="font-medium">
          {downloads > 0
            ? `Closes after ${time} or ${plural(downloads, 'download')}, whichever comes first.`
            : 'Allow at least 1 download.'}
        </p>
        {me?.isDemo && <p className="mt-1 text-soft">Demo links end together with your demo.</p>}
      </div>
      {/* On small phones the choices scroll, but the button and any problem always stay in view. */}
      <div className="sticky bottom-0 -mx-1 -mb-6 grid gap-4 bg-panel px-1 pt-1 pb-6 sm:static sm:m-0 sm:p-0">
        {creating.isError && (
          <Notice kind="error" title="The link was not created">
            Check your connection, then try again.
          </Notice>
        )}
        <Button type="submit" icon="boat" loading={creating.isPending}>
          Create link
        </Button>
      </div>
    </form>
  );
}

function FinishedLink({ url, hasPassword, onDone }: { url: string; hasPassword: boolean; onDone: () => void }) {
  const address = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no');

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied('yes');
    } catch {
      // Some browsers refuse. Selecting the address makes it easy to copy by hand.
      setCopied('failed');
      address.current?.select();
    }
  }

  return (
    <div className="grid gap-5">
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
        className="min-h-13 w-full rounded-full border-2 border-line bg-page px-6 text-ellipsis"
      />
      <div className="flex gap-3">
        <Button autoFocus icon={copied === 'yes' ? 'check' : 'copy'} className="flex-1" onClick={copy}>
          {copied === 'yes' ? 'Copied' : 'Copy link'}
        </Button>
        <Button look="quiet" onClick={onDone}>
          Done
        </Button>
      </div>
      <p role="status" className={copied === 'failed' ? 'font-medium' : 'sr-only'}>
        {copied === 'yes' && 'Link copied'}
        {copied === 'failed' && 'Your browser did not allow copying. The address is selected, so copy it by hand.'}
      </p>
    </div>
  );
}
