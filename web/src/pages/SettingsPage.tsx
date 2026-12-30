import { useMutation } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { Button } from '../components/Button';
import { ConfirmButton } from '../components/ConfirmButton';
import { ShortHeader } from '../components/Layout';
import { Choices } from '../components/ui/fields';
import { deleteAccount, signOut } from '../lib/api';
import { getTheme, saveTheme, type Theme } from '../lib/theme';
import { useMe } from '../lib/useMe';

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: 'system', label: 'Same as device' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function SettingsPage() {
  const { data: me } = useMe();
  const [theme, setTheme] = useState(getTheme);
  const signingOut = useMutation({
    mutationFn: signOut,
    // Load a fresh page, so nothing about this person stays in the browser's memory.
    onSuccess: () => window.location.assign('/'),
  });

  if (!me) {
    return null;
  }

  function chooseTheme(next: Theme) {
    saveTheme(next);
    setTheme(next);
  }

  return (
    <>
      <ShortHeader />
      <main className="mx-auto max-w-6xl px-5 pt-7 pb-16 sm:px-8 sm:pt-10 sm:pb-24">
        <h1 className="flex min-h-13 items-center text-[2.6rem] leading-none font-light tracking-tight sm:text-5xl">
          Settings
        </h1>
        <div className="mt-5">
          <Setting title="Profile" text={me.isDemo ? 'This demo account is yours alone and closes after 2 hours.' : 'Your name and picture come from Google.'}>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
              <Avatar name={me.name} url={me.avatarUrl} />
              <div className="min-w-40 flex-1">
                <p className="text-lg font-semibold break-words">{me.name}</p>
                <p className="break-words text-soft">{me.email ?? 'No email address'}</p>
              </div>
              <Button look="quiet" loading={signingOut.isPending} onClick={() => signingOut.mutate()}>
                Sign out
              </Button>
            </div>
            {signingOut.isError && (
              <p role="alert" className="mt-4 font-medium">
                That did not work. Check your connection, then try again.
              </p>
            )}
          </Setting>
          <Setting title="Theme" text="How Sandook looks on this device.">
            <Choices legend="Theme" hideLegend look="chips" options={THEME_OPTIONS} value={theme} onChange={chooseTheme} />
          </Setting>
          <Setting title="Delete account" text="Removes your documents, links, history and profile from our server.">
            <ConfirmButton
              label="Delete my account"
              icon="trash"
              className="-mx-3"
              question="Delete your account and all documents?"
              text="Every file is removed for good and every share link stops working. This cannot be undone."
              confirm="Delete everything"
              keep="Keep my account"
              action={async () => {
                await deleteAccount();
                window.location.assign('/');
              }}
            />
          </Setting>
        </div>
      </main>
    </>
  );
}

function Setting({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-12 gap-y-5 border-b border-line py-8 last:border-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <div>
        <h2 className="text-[1.625rem] leading-tight font-semibold tracking-tight">{title}</h2>
        <p className="mt-1.5 max-w-[36ch] text-soft">{text}</p>
      </div>
      <div className="min-w-0 self-center">{children}</div>
    </section>
  );
}

/** The Google picture, or the first letter of the name. */
function Avatar({ name, url }: { name: string; url: string | null }) {
  const shape = 'size-16 shrink-0 rounded-full';
  return url ? (
    <img src={url} alt="" referrerPolicy="no-referrer" className={shape} />
  ) : (
    <span aria-hidden="true" className={`grid place-items-center bg-deep text-2xl font-semibold text-white ${shape}`}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
