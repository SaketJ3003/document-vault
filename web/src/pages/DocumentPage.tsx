import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button } from '../components/Button';
import { PageHeader } from '../components/Layout';
import { Message } from '../components/Message';
import { ShareSection } from '../components/ShareSection';
import {
  ApiError,
  CATEGORIES,
  deleteDocument,
  fileUrl,
  getDocument,
  updateDocument,
  type Category,
  type VaultDocument,
} from '../lib/api';
import { describeFile, formatDate } from '../lib/format';

export function DocumentPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const document = useQuery({ queryKey: ['document', id], queryFn: () => getDocument(id), retry: false });

  if (document.isPending) {
    return <Message title="Opening the document…" />;
  }
  if (document.isError) {
    // 400 means the address does not contain a valid id.
    const missing = document.error instanceof ApiError && [400, 404].includes(document.error.status);
    return missing ? (
      <Message
        title="This document does not exist"
        text="It may have been deleted."
        action={{ label: 'Go to Vault', onClick: () => navigate('/vault') }}
      />
    ) : (
      <Message
        title="The document could not be opened"
        text="Check your connection, then try again."
        action={{ label: 'Try again', onClick: () => document.refetch() }}
      />
    );
  }

  return (
    <>
      <PageHeader title={document.data.name}>
        <a
          href={`${fileUrl(id)}?download=1`}
          className="flex min-h-12 items-center rounded-full bg-coral px-6 font-semibold text-coral-ink hover:brightness-105"
        >
          Download
        </a>
      </PageHeader>
      <main className="mx-auto grid max-w-6xl gap-12 px-5 py-10 sm:px-8 md:grid-cols-[1.6fr_1fr]">
        <div className="grid min-w-0 content-start gap-12">
          <Preview document={document.data} />
          <ShareSection documentId={document.data.id} />
        </div>
        <div className="grid content-start gap-10">
          <Details key={document.data.id} document={document.data} />
          <DeleteDocument document={document.data} />
        </div>
      </main>
    </>
  );
}

function Preview({ document }: { document: VaultDocument }) {
  return (
    <section aria-label="Preview" className="min-w-0">
      {document.mimeType === 'application/pdf' ? (
        <iframe
          src={fileUrl(document.id)}
          title={`Preview of ${document.name}`}
          className="h-[70dvh] w-full rounded-2xl border border-line bg-white"
        />
      ) : (
        <img
          src={fileUrl(document.id)}
          alt={`Preview of ${document.name}`}
          className="max-h-[80dvh] rounded-2xl border border-line"
        />
      )}
      <a
        href={fileUrl(document.id)}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex min-h-11 items-center underline underline-offset-4"
      >
        Open in a new tab
      </a>
    </section>
  );
}

function Details({ document }: { document: VaultDocument }) {
  const [name, setName] = useState(document.name);
  const [category, setCategory] = useState<Category>(document.category);
  const queryClient = useQueryClient();
  const saving = useMutation({
    mutationFn: () => updateDocument(document.id, { name, category }),
    onSuccess: (saved) => {
      setName(saved.name); // the server trims spaces
      queryClient.setQueryData(['document', saved.id], saved);
      return queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
  const changed = name.trim() !== document.name || category !== document.category;
  const field = 'mt-1 min-h-12 w-full rounded-xl border border-line bg-panel px-4';

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        saving.mutate();
      }}
      className="grid gap-5"
    >
      <h2 className="text-xl font-medium">Details</h2>
      <label>
        Name
        <input
          required
          maxLength={150}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={field}
        />
      </label>
      <label>
        Category
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value as Category)}
          className={field}
        >
          {Object.entries(CATEGORIES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <p className="text-soft">
        {describeFile(document)}. Uploaded {formatDate(document.createdAt)}.
      </p>
      <Button type="submit" look="quiet" disabled={!changed || !name.trim() || saving.isPending}>
        {saving.isPending ? 'Saving…' : 'Save changes'}
      </Button>
      <p role="status">
        {saving.isError && `Not saved: ${saving.error.message}`}
        {saving.isSuccess && !changed && 'Changes saved'}
      </p>
    </form>
  );
}

function DeleteDocument({ document }: { document: VaultDocument }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const deleting = useMutation({
    mutationFn: () => deleteDocument(document.id),
    onSuccess: async () => {
      await navigate('/vault');
      queryClient.removeQueries({ queryKey: ['document', document.id] });
      await queryClient.invalidateQueries();
    },
  });

  return (
    <section className="border-t border-line pt-8">
      <Button look="quiet" onClick={() => dialog.current?.showModal()}>
        Delete document
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby="delete-title"
        className="m-auto w-[min(26rem,calc(100%-2.5rem))] rounded-3xl bg-panel p-8 text-ink backdrop:bg-black/50"
      >
        <h2 id="delete-title" className="text-2xl font-medium break-words">
          Delete “{document.name}”?
        </h2>
        <p className="mt-3 text-soft">The file is removed for good and its share links stop working. This cannot be undone.</p>
        {deleting.isError && (
          <p role="alert" className="mt-3">
            Not deleted: {deleting.error.message}. Please try again.
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button disabled={deleting.isPending} onClick={() => deleting.mutate()}>
            {deleting.isPending ? 'Deleting…' : 'Delete'}
          </Button>
          <Button look="quiet" onClick={() => dialog.current?.close()}>
            Keep it
          </Button>
        </div>
      </dialog>
    </section>
  );
}
