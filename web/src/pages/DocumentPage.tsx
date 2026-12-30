import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button, buttonClass } from '../components/Button';
import { DocumentDetails } from '../components/DocumentDetails';
import { DocumentLinks } from '../components/DocumentLinks';
import { Folder, FolderShape } from '../components/Folder';
import { Message } from '../components/Message';
import { PaperLines } from '../components/PaperSheet';
import { SharePanel } from '../components/SharePanel';
import { ApiError, fileUrl, getDocument, type VaultDocument } from '../lib/api';
import { describeDocument } from '../lib/format';
import { drawPicture } from '../lib/picture';
import { useLinks } from '../lib/useLinks';

export function DocumentPage() {
  const { id = '' } = useParams();
  const document = useQuery({ queryKey: ['document', id], queryFn: () => getDocument(id), retry: false });

  if (document.isError) {
    return <Problem error={document.error} onRetry={() => document.refetch()} />;
  }
  return (
    <main className="page-width pt-3 pb-14">
      <Link to="/vault" className="mb-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:decoration-2">
        Back to vault
      </Link>
      {document.data ? (
        <OpenDocument key={id} document={document.data} />
      ) : (
        <>
          <p role="status" className="sr-only">
            Opening the document…
          </p>
          <FolderShape className="h-120" />
        </>
      )}
    </main>
  );
}

/** The page is one large open folder: the paper on the left, its links on the right, its name on the front. */
function OpenDocument({ document }: { document: VaultDocument }) {
  const [sharing, setSharing] = useState(false);
  const links = useLinks(document.id);
  const picture = useQuery({
    queryKey: ['picture', document.id, 'large'],
    queryFn: () => drawPicture(document, 1100),
    staleTime: Infinity, // a stored file never changes
    retry: false,
  });

  return (
    <>
      <Folder
        live={Boolean(links.open?.length)}
        tab="w-[34%]"
        front="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-4 sm:flex-nowrap sm:px-7 sm:py-5"
        back={
          <div className="grid items-start gap-x-9 gap-y-6 px-5 pt-5 sm:grid-cols-[minmax(0,23rem)_minmax(0,1fr)] sm:px-7 sm:pt-6">
            <div className="h-64 overflow-hidden bg-sheet text-sheet-ink sm:h-100">
              {picture.data ? (
                <img
                  src={picture.data.src}
                  width={picture.data.width}
                  height={picture.data.height}
                  alt={`First page of ${document.name}`}
                  className="h-auto w-full"
                />
              ) : (
                <div className="p-6">
                  {picture.isError && (
                    <p className="mb-5 font-medium">There is no picture of this file, but you can still open it.</p>
                  )}
                  <PaperLines />
                </div>
              )}
            </div>
            <DocumentLinks {...links} />
          </div>
        }
      >
        <div className="min-w-0">
          <h1 className="line-clamp-3 text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.1] font-bold tracking-[-0.03em] break-words">
            {document.name}
          </h1>
          <p className="mt-0.5">{describeDocument(document)}</p>
        </div>
        <div className="flex gap-2 max-sm:w-full max-sm:*:flex-1">
          <Button onClick={() => setSharing(true)} className="sm:min-h-10 sm:px-5">
            Share
          </Button>
          <a href={`${fileUrl(document.id)}?download=1`} className={`${buttonClass('second')} sm:min-h-10`}>
            Download
          </a>
        </div>
      </Folder>
      <DocumentDetails document={document} pages={picture.data?.pages} />
      {sharing && <SharePanel document={document} onClose={() => setSharing(false)} />}
    </>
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
