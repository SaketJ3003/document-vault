import { useMutation, useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useParams } from 'react-router';
import { Button } from '../components/Button';
import { TideLine } from '../components/TideLine';
import { Waves } from '../components/Waves';
import { ApiError, downloadSharedFile, openSharedLink, type SharedFile } from '../lib/api';
import { describeFile, formatDateTime, plural } from '../lib/format';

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
    return <ShareLayout title="Opening the link…" />;
  }
  if (shared.isError) {
    const closed = shared.error instanceof ApiError && [404, 410].includes(shared.error.status);
    return closed ? (
      <ShareLayout title={shared.error.message}>
        <p>Ask the person who sent it to create a new one.</p>
      </ShareLayout>
    ) : (
      <ShareLayout title="The link could not be opened">
        <p>Check your connection, then try again.</p>
        <Button onClick={() => shared.refetch()}>Try again</Button>
      </ShareLayout>
    );
  }
  return (
    <ShareLayout title={`${shared.data.sharedBy} shared a document with you`}>
      <DownloadCard token={token} file={shared.data} />
    </ShareLayout>
  );
}

function DownloadCard({ token, file }: { token: string; file: SharedFile }) {
  const downloading = useMutation({
    mutationFn: () => downloadSharedFile(token),
    onSuccess: (content) => saveFile(content, file.fileName),
  });
  const ended = downloading.error instanceof ApiError && downloading.error.status === 410;
  const downloadsLeft = file.downloadsLeft - (downloading.isSuccess ? 1 : 0);

  return (
    <>
      <div>
        <h2 className="text-2xl font-medium break-words">{file.fileName}</h2>
        <p className="text-soft">{describeFile(file)}</p>
      </div>
      <div className="grid gap-2.5">
        <TideLine {...file} downloadsLeft={downloadsLeft} />
        <p className="flex flex-wrap justify-between gap-x-6">
          <span>{plural(downloadsLeft, 'download')} left</span>
          <span className="text-soft">Ends {formatDateTime(file.expiresAt)}</span>
        </p>
      </div>
      <p role="status" className="empty:hidden">
        {downloading.isSuccess && 'Downloaded. Check your downloads folder.'}
        {downloading.isError && `Not downloaded: ${downloading.error.message}`}
      </p>
      {!downloading.isSuccess && !ended && (
        <Button disabled={downloading.isPending} onClick={() => downloading.mutate()}>
          {downloading.isPending ? 'Downloading…' : 'Download'}
        </Button>
      )}
      <p className="text-sm text-soft">
        The sender can see when this link is opened and when the file is downloaded.
      </p>
    </>
  );
}

function ShareLayout({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr]">
      <header className="relative bg-deep text-white">
        <p className="mx-auto max-w-6xl px-5 py-5 text-lg font-semibold sm:px-8">Document Vault</p>
        <h1 className="mx-auto max-w-[18em] px-5 pt-8 pb-56 text-center text-4xl leading-[1.1] font-light tracking-tight text-balance break-words sm:text-5xl">
          {title}
        </h1>
        <Waves />
      </header>
      {children && (
        <main className="relative z-10 mx-auto -mt-36 w-full max-w-md px-5 pb-12">
          <div className="grid gap-5 rounded-3xl bg-panel p-8 shadow-[0_22px_50px_-26px_#063030]">
            {children}
          </div>
        </main>
      )}
    </div>
  );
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
