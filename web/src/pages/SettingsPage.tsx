import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '../components/Button';
import { PageHeader } from '../components/Layout';
import { signOut } from '../lib/api';
import { getTheme, saveTheme, THEMES, type Theme } from '../lib/theme';
import { useMe } from '../lib/useMe';

const THEME_LABELS: Record<Theme, string> = {
  system: 'Same as device',
  light: 'Light',
  dark: 'Dark',
};

export function SettingsPage() {
  const { data: me } = useMe();
  const [theme, setTheme] = useState(getTheme);
  const signingOut = useMutation({
    mutationFn: signOut,
    // Load a fresh page, so nothing about this person stays in the browser's memory.
    onSuccess: () => window.location.assign('/login'),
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
      <PageHeader title="Settings" />
      <main className="mx-auto grid max-w-6xl gap-12 px-5 py-10 sm:px-8">
        <section>
          <h2 className="mb-4 text-xl font-medium">Profile</h2>
          <div className="flex items-center gap-4">
            {me.avatarUrl && (
              <img
                src={me.avatarUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="size-14 rounded-full"
              />
            )}
            <div className="min-w-0">
              <p className="font-semibold">{me.name}</p>
              <p className="break-words text-soft">{me.email}</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-soft">Your name and picture come from Google.</p>
        </section>

        <fieldset>
          <legend className="mb-4 text-xl font-medium">Theme</legend>
          <div className="flex flex-wrap gap-3">
            {THEMES.map((option) => (
              <label
                key={option}
                className="flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-line bg-panel px-5 has-checked:border-water has-checked:bg-wash"
              >
                <input
                  type="radio"
                  name="theme"
                  checked={theme === option}
                  onChange={() => chooseTheme(option)}
                  className="size-4 accent-coral"
                />
                {THEME_LABELS[option]}
              </label>
            ))}
          </div>
        </fieldset>

        <section>
          <h2 className="mb-4 text-xl font-medium">Session</h2>
          <Button look="quiet" disabled={signingOut.isPending} onClick={() => signingOut.mutate()}>
            {signingOut.isPending ? 'Signing out…' : 'Sign out'}
          </Button>
          {signingOut.isError && (
            <p role="alert" className="mt-3">
              Could not sign out. Check your connection and try again.
            </p>
          )}
        </section>
      </main>
    </>
  );
}
