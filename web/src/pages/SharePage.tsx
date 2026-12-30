import { useMutation, useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { ArrivalScene, type Arrival } from '../components/art/ArrivalScene';
import { Logo } from '../components/art/Logo';
import { Button } from '../components/Button';
import { TideLine } from '../components/TideLine';
import { TextField } from '../components/ui/fields';
import { Icon } from '../components/ui/Icon';
import { Card, Notice, Skeleton } from '../components/ui/surfaces';
import { ApiError, downloadSharedFile, openSharedLink, type SharedFile } from '../lib/api';
import { describeFile, formatDateTime, plural, timeLeft } from '../lib/format';

/** What a receiver sees. No account is needed. */
export function SharePage() {
  const { token = '' } = useParams();
  const shared = useQuery({
    queryKey: ['shared', token],
    queryFn: () => openSharedLink(token),
    // Each request is written to the owner's history, so ask only once per visit.
    staleTime: Infinity,
    retry: false,
  });

  if (shared.isPending) {
    return (
      <Scene arrival="waiting" title="Opening the link…">
        <Skeleton className="h-72 rounded-card" />
      </Scene>
    );
  }
  if (shared.isError) {
    return hasStatus(shared.error, 404, 410) ? (
      <Ended error={shared.error} />
    ) : (
      <Scene arrival="waiting" title="The link did not open">
        <p className="text-center text-soft">Check your connection, then try again.</p>
        <Button className="mx-auto mt-6" loading={shared.isFetching} onClick={() => shared.refetch()}>
          Try again
        </Button>
      </Scene>
    );
  }
  return <SharedPaper token={token} shared={shared.data} />;
}

function SharedPaper({ token, shared }: { token: string; shared: SharedFile }) {
  const [password, setPassword] = useState('');
  const downloading = useMutation({
    mutationFn: () => downloadSharedFile(token, password || undefined),
    onSuccess: ({ content, fileName }) => saveFile(content, fileName),
  });
  const { error, isSuccess } = downloading;
  const downloadsLeft = shared.downloadsLeft - (isSuccess ? 1 : 0);

  // Somebody took the last download, or the time ran out, while this page was open.
  if (hasStatus(error, 404, 410)) {
    return <Ended error={error} />;
  }
  return (
    <Scene
      arrival={isSuccess ? 'delivered' : shared.file ? 'open' : 'protected'}
      title={`${shared.sharedBy} shared a document with you`}
    >
      <Card className="grid gap-6">
        {shared.file ? (
          <div>
            <h2 className="text-[1.625rem] leading-tight font-semibold tracking-tight break-words">{shared.file.name}</h2>
            <p className="mt-1 text-soft">{describeFile(shared.file)}</p>
          </div>
        ) : (
          <div>
            <h2 className="text-[1.625rem] leading-tight font-semibold tracking-tight">Protected document</h2>
            <p className="mt-1 text-soft">Ask the sender for the password if you do not have it.</p>
          </div>
        )}
        <div>
          <TideLine {...shared} downloadsLeft={downloadsLeft} category="RENT" />
          <p className="mt-2.5 flex flex-wrap justify-between gap-x-6">
            <span className="font-semibold">{plural(downloadsLeft, 'download')} left</span>
            <span className="text-soft" title={`Closes ${formatDateTime(shared.expiresAt)}`}>
              {timeLeft(shared.expiresAt)}
            </span>
          </p>
        </div>
        {isSuccess ? (
          <Notice kind="success" title="Downloaded. Check your downloads folder." />
        ) : isLocked(error) ? (
          <Locked error={error} onRetry={downloading.reset} />
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              downloading.mutate();
            }}
            className="grid gap-5"
          >
            {!shared.file && (
              <TextField
                label="Password"
                type="password"
                required
                maxLength={100}
                autoComplete="off"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                // The server says how many attempts are left.
                error={hasStatus(error, 401) ? error.message : undefined}
              />
            )}
            {error && !hasStatus(error, 401) && (
              <Notice kind="error" title="The file did not download">
                Check your connection, then try again.
              </Notice>
            )}
            <Button type="submit" icon="download" loading={downloading.isPending}>
              {downloading.isPending ? 'Downloading…' : 'Download'}
            </Button>
          </form>
        )}
      </Card>
      <p className="mx-auto mt-5 max-w-[44ch] text-center text-[0.9375rem] text-soft">
        The sender can see when this link is opened and when the file is downloaded.
      </p>
    </Scene>
  );
}

function Locked({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  return (
    <div role="alert" className="grid justify-items-center gap-1 rounded-[20px] bg-wash px-5 py-6 text-center">
      <span className="mb-2 grid size-14 place-items-center rounded-full bg-panel text-teal">
        <Icon name="lock" className="size-7" />
      </span>
      <p className="text-lg font-semibold">Too many wrong passwords</p>
      <p className="text-soft">
        {error.status === 429 ? 'This link is locked for a while.' : 'This link is now locked for 15 minutes.'} Come back
        later with the right password, or ask the sender for a new link.
      </p>
      <Button look="text" className="mt-1" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

function Ended({ error }: { error: ApiError }) {
  return (
    <Scene arrival="ended" title={error.message}>
      <Card className="text-center">
        <p className="mx-auto max-w-[34ch] text-lg text-balance">
          {error.status === 404
            ? 'Check that you have the whole address, or ask the person who sent it.'
            : 'If you still need the paper, ask the person who sent it for a new link.'}
        </p>
      </Card>
      <p className="mx-auto mt-6 max-w-[40ch] text-center text-soft">
        Links on Sandook close by themselves, so papers are not left lying around.
        <Link to="/" className="mx-auto flex min-h-11 w-fit items-center font-semibold text-teal underline underline-offset-4">
          See how it works
        </Link>
      </p>
    </Scene>
  );
}

function Scene({ arrival, title, children }: { arrival: Arrival; title: string; children: ReactNode }) {
  return (
    <>
      <header className="relative overflow-hidden bg-deep text-white">
        <div className="mx-auto flex max-w-6xl px-5 py-2.5 sm:px-8">
          <Link to="/" className="flex min-h-11 items-center">
            <Logo />
          </Link>
        </div>
        {/* There is always room for two lines, so nothing jumps when the title arrives. */}
        <h1 className="mx-auto max-w-[20ch] px-5 pt-3 pb-52 text-center text-[2.1rem] leading-[1.1] font-light tracking-tight text-balance break-words sm:pt-6 sm:pb-60 sm:text-5xl">
          <span className="flex min-h-[2.2em] items-center justify-center">{title}</span>
        </h1>
        <ArrivalScene arrival={arrival} />
      </header>
      <main className="mx-auto grid max-w-lg px-5 pt-4 pb-14">{children}</main>
    </>
  );
}

function hasStatus(error: unknown, ...statuses: number[]): error is ApiError {
  return error instanceof ApiError && statuses.includes(error.status);
}

/** 429 means locked. The wrong password that starts the lock is a 401 that names no attempts left. */
function isLocked(error: unknown): error is ApiError {
  return hasStatus(error, 429) || (hasStatus(error, 401) && error.message.includes('locked'));
}

/** Hands the downloaded bytes to the browser's own "save file" step. */
function saveFile(content: Blob, fileName: string) {
  const url = URL.createObjectURL(content);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
