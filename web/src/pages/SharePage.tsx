import { useMutation, useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { useParams } from 'react-router';
import { Button } from '../components/Button';
import { Folder } from '../components/Folder';
import { Logo } from '../components/Logo';
import { PaperLines } from '../components/PaperSheet';
import { ErrorText } from '../components/ui/ErrorText';
import { TextField } from '../components/ui/fields';
import { ApiError, downloadSharedFile, openSharedLink, type SharedFile } from '../lib/api';
import { describeFile, formatDateTime, plural, timeLeft } from '../lib/format';
import { useNow } from '../lib/useNow';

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
      <ReceivedFolder live={false} closed title="Opening the link…">
        {null}
      </ReceivedFolder>
    );
  }
  if (shared.isError) {
    return hasStatus(shared.error, 404, 410) ? (
      <Closed error={shared.error} />
    ) : (
      <ReceivedFolder live={false} closed title="The link did not open">
        <p>Check your connection, then try again.</p>
        <Button className="mt-4" loading={shared.isFetching && 'Trying again…'} onClick={() => shared.refetch()}>
          Try again
        </Button>
      </ReceivedFolder>
    );
  }
  return <SharedPaper token={token} shared={shared.data} />;
}

function SharedPaper({ token, shared }: { token: string; shared: SharedFile }) {
  const now = useNow();
  const [password, setPassword] = useState('');
  const downloading = useMutation({
    mutationFn: () => downloadSharedFile(token, password || undefined),
    onSuccess: ({ content, fileName }) => saveFile(content, fileName),
  });
  const { error, isSuccess } = downloading;
  const downloadsLeft = shared.downloadsLeft - (isSuccess ? 1 : 0);

  // Somebody took the last download, or the link was cancelled, while this page was open.
  if (hasStatus(error, 404, 410)) {
    return <Closed error={error} />;
  }
  if (isSuccess && downloadsLeft === 0) {
    return (
      <ReceivedFolder live={false} closed title="Downloaded. This link is now closed.">
        <p>That was the last download. Check your downloads folder.</p>
      </ReceivedFolder>
    );
  }
  if (Date.parse(shared.expiresAt) <= now) {
    return <Closed error={new ApiError(410, 'This link has expired')} />;
  }
  return (
    <ReceivedFolder live title={shared.file ? withoutEnding(shared.file.name) : 'This paper is locked'}>
      {shared.file ? (
        <p>
          {describeFile(shared.file)}
          <br />
          Shared by {shared.sharedBy}
        </p>
      ) : (
        <p>{shared.sharedBy} shared this with a password. Ask them for it.</p>
      )}
      <div className="my-6" title={`Closes ${formatDateTime(shared.expiresAt)}`}>
        <p className="text-3xl leading-[1.05] font-bold tracking-[-0.03em]">{timeLeft(shared.expiresAt, now)}</p>
        <p className="mt-1 font-medium">{plural(downloadsLeft, 'download')} left</p>
      </div>
      {isSuccess ? (
        <p role="status" className="font-semibold">
          Downloaded. Check your downloads folder.
        </p>
      ) : isLocked(error) ? (
        <Locked error={error} onRetry={downloading.reset} />
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            downloading.mutate();
          }}
          className="grid gap-4"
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
            <ErrorText>The file did not download. Check your connection, then try again.</ErrorText>
          )}
          <Button type="submit" className="sm:min-h-11" loading={downloading.isPending && 'Downloading…'}>
            Download
          </Button>
        </form>
      )}
      <p className="mt-5 text-sm">
        The sender can see when this link is opened and when the file is downloaded.
      </p>
    </ReceivedFolder>
  );
}

function Locked({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  return (
    <div>
      <ErrorText>
        <p>Too many wrong passwords</p>
        <p className="font-normal">
          {error.status === 429 ? 'This link is locked for a while.' : 'This link is now locked for 15 minutes.'} Come
          back later with the right password, or ask the sender for a new link.
        </p>
      </ErrorText>
      <Button look="second" className="mt-4 w-full" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

function Closed({ error }: { error: ApiError }) {
  return (
    <ReceivedFolder live={false} closed title={error.status === 404 ? 'This link does not exist' : 'This link has closed'}>
      <p>
        {error.status === 404
          ? 'Check that you have the whole address, or ask the person who sent it.'
          : `${error.message}. Ask the person who sent it for a new link.`}
      </p>
    </ReceivedFolder>
  );
}

type ReceivedFolderProps = {
  live: boolean;
  /** Without a paper. The front slides up over the place where it was. */
  closed?: boolean;
  title: string;
  children: ReactNode;
};

/** One folder: it fills a phone, and stands in the middle of a larger screen. */
function ReceivedFolder({ live, closed = false, title, children }: ReceivedFolderProps) {
  return (
    <div className="flex min-h-dvh flex-col sm:items-center">
      <header className="w-full px-5 pt-6 pb-5 sm:max-w-92 sm:px-0 sm:pt-12">
        <Logo />
      </header>
      <main className="flex w-full flex-1 flex-col sm:max-w-92 sm:flex-none">
        <Folder
          live={live}
          tab="w-[46%]"
          className="flex-1"
          front="max-sm:rounded-b-none px-5 pt-5 pb-6"
          back={
            <div
              aria-hidden="true"
              className={`overflow-hidden px-[8%] pt-4 transition-[height] duration-400 ${closed ? 'h-14' : 'h-36'}`}
            >
              {/* Only lines. A readable preview would let people skip the download limit. */}
              {!closed && (
                <div className="h-full bg-sheet px-6 pt-5">
                  <PaperLines />
                </div>
              )}
            </div>
          }
        >
          <h1 className="mb-1.5 text-2xl leading-[1.08] font-bold tracking-[-0.03em] break-words">{title}</h1>
          <div aria-live="polite">{children}</div>
        </Folder>
      </main>
    </div>
  );
}

/** "Rent agreement.pdf" becomes "Rent agreement". The type is shown below it. */
function withoutEnding(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, '');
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
