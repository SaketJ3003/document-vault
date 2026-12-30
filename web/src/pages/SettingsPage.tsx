import { useMutation } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Button } from '../components/Button';
import { ConfirmButton } from '../components/ConfirmButton';
import { ThemeChoice } from '../components/ThemeChoice';
import { ErrorText } from '../components/ui/ErrorText';
import { deleteAccount, signOut } from '../lib/api';
import { useMe } from '../lib/useMe';

export function SettingsPage() {
  const { data: me } = useMe();
  const signingOut = useMutation({
    mutationFn: signOut,
    // Load a fresh page, so nothing about this person stays in the browser's memory.
    onSuccess: () => window.location.assign('/'),
  });

  if (!me) {
    return null;
  }

  return (
    <main className="page-width pt-6 pb-14">
      <h1 className="page-title">Settings</h1>
      <div className="mt-6 border-t-[1.5px] border-ink">
        <Setting title="Profile" text="Your name and picture come from Google.">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <Avatar name={me.name} url={me.avatarUrl} />
            <div className="min-w-0 flex-1 basis-36">
              <p className="text-base font-bold break-words">{me.name}</p>
              <p className="break-words text-muted">{me.email ?? 'No email address'}</p>
            </div>
            <Button look="second" loading={signingOut.isPending && 'Signing out…'} onClick={() => signingOut.mutate()}>
              Sign out
            </Button>
          </div>
          {signingOut.isError && (
            <ErrorText className="mt-3">That did not work. Check your connection, then try again.</ErrorText>
          )}
        </Setting>
        <Setting title="Theme" text="How Sandook looks on this device.">
          <ThemeChoice />
        </Setting>
        <Setting title="Delete account" text="Removes your documents, links, history and profile from our server.">
          <ConfirmButton
            label="Delete my account"
            look="danger"
            question="Delete your account and all documents?"
            text="Every file is removed for good and every share link stops working. This cannot be undone."
            confirm="Delete everything"
            working="Deleting…"
            keep="Keep my account"
            action={async () => {
              await deleteAccount();
              window.location.assign('/');
            }}
          />
        </Setting>
      </div>
    </main>
  );
}

function Setting({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="grid items-center gap-x-10 gap-y-4 border-b border-line py-6 last:border-0 sm:grid-cols-[17rem_1fr]">
      <div>
        <h2 className="section-title">{title}</h2>
        <p className="max-w-[36ch] text-sm text-muted">{text}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** The Google picture, or the first letter of the name. */
function Avatar({ name, url }: { name: string; url: string | null }) {
  const shape = 'size-10 shrink-0 rounded-full';
  return url ? (
    <img src={url} alt="" referrerPolicy="no-referrer" className={shape} />
  ) : (
    <span aria-hidden="true" className={`grid place-items-center bg-chip text-base font-bold ${shape}`}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
