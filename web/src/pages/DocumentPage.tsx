import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button, buttonClass } from '../components/Button';
import { DocumentDetails } from '../components/DocumentDetails';
import { DocumentLinks } from '../components/DocumentLinks';
import { DocumentPicture } from '../components/DocumentPicture';
import { ShortHeader } from '../components/Layout';
import { Message } from '../components/Message';
import { NewLinkDialog } from '../components/NewLinkDialog';
import { CategoryBadge, Icon } from '../components/ui/Icon';
import { Skeleton } from '../components/ui/surfaces';
import { ApiError, fileUrl, getDocument, type VaultDocument } from '../lib/api';

export function DocumentPage() {
  const { id = '' } = useParams();
  const document = useQuery({ queryKey: ['document', id], queryFn: () => getDocument(id), retry: false });

  return (
    <>
      <ShortHeader />
      {document.isPending && <Loading />}
      {document.isError && <Problem error={document.error} onRetry={() => document.refetch()} />}
      {document.data && <OpenDocument key={id} document={document.data} />}
    </>
  );
}

const page = 'mx-auto max-w-6xl px-5 pt-5 pb-16 sm:px-8 sm:pb-24';
const columns = 'mt-8 grid gap-x-10 gap-y-10 md:grid-cols-[1.35fr_1fr] lg:gap-x-14';

function OpenDocument({ document }: { document: VaultDocument }) {
  const [sharing, setSharing] = useState(false);

  return (
    <main className={page}>
      <Link
        to="/vault"
        className="-ml-1 inline-flex min-h-11 items-center gap-1.5 font-semibold text-teal underline-offset-4 hover:underline"
      >
        <Icon name="down" className="size-5 rotate-90" />
        Vault
      </Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
        <div className="flex min-w-0 flex-1 basis-80 items-center gap-4 sm:gap-5">
          <CategoryBadge category={document.category} className="size-14 sm:size-16" />
          <h1 className="min-w-0 text-[2rem] leading-[1.1] font-light tracking-tight text-balance break-words sm:text-5xl">
            {document.name}
          </h1>
        </div>
        <div className="flex w-full gap-3 sm:w-auto">
          <Button icon="boat" className="flex-1" onClick={() => setSharing(true)}>
            Share
          </Button>
          <a href={`${fileUrl(document.id)}?download=1`} className={`${buttonClass('quiet')} flex-1`}>
            <Icon name="download" className="size-5.5 text-teal" />
            Download
          </a>
        </div>
      </div>
      <div className={columns}>
        <DocumentPicture document={document} />
        <div className="grid min-w-0 content-start gap-10">
          <DocumentLinks document={document} />
          <DocumentDetails document={document} />
        </div>
      </div>
      {sharing && <NewLinkDialog documentId={document.id} onClose={() => setSharing(false)} />}
    </main>
  );
}

/** The same shapes as the finished page, so nothing jumps. */
function Loading() {
  return (
    <main className={page}>
      <p role="status" className="sr-only">
        Opening the document…
      </p>
      <Skeleton className="mt-3 h-5 w-20 rounded-full" />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-6">
        <div className="flex flex-1 basis-80 items-center gap-5">
          <Skeleton className="size-14 rounded-paper sm:size-16" />
          <Skeleton className="h-10 w-3/5 rounded-full" />
        </div>
        <Skeleton className="h-13 w-full rounded-full sm:w-76" />
      </div>
      <div className={columns}>
        <Skeleton className="h-[calc(40dvh+2.5rem)] rounded-card md:h-auto md:aspect-[1/1.35]" />
        <div className="grid content-start gap-10">
          <Skeleton className="mt-16 h-52 rounded-card" />
          <Skeleton className="mt-16 h-52 rounded-card" />
        </div>
      </div>
    </main>
  );
}

function Problem({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const navigate = useNavigate();
  // 400 means the address does not contain a valid id.
  const missing = error instanceof ApiError && [400, 404].includes(error.status);

  return missing ? (
    <Message
      title="This document does not exist"
      text="It may have been deleted, or the address is mistyped."
      action={{ label: 'Go to Vault', onClick: () => navigate('/vault') }}
    />
  ) : (
    <Message
      title="The document did not open"
      text="Check your connection, then try again."
      action={{ label: 'Try again', onClick: onRetry }}
    />
  );
}
