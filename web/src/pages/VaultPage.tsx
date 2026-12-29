import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useRef, useState, type DragEvent } from 'react';
import { Button } from '../components/Button';
import { DocumentGallery } from '../components/DocumentGallery';
import { DocumentList } from '../components/DocumentList';
import { PageHeader } from '../components/Layout';
import { UploadStatus } from '../components/UploadStatus';
import { CATEGORIES, listDocuments } from '../lib/api';
import { useDebounced } from '../lib/useDebounced';
import { useMe } from '../lib/useMe';
import { useUploads } from '../lib/useUploads';

const field = 'min-h-12 rounded-xl border border-line bg-panel px-4';

export function VaultPage() {
  const { data: me } = useMe();
  const { uploads, addFiles, clearUploads } = useUploads();
  const fileInput = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [view, setView] = useState(() => localStorage.getItem('view') ?? 'gallery');
  const [dragging, setDragging] = useState(false);
  const settledSearch = useDebounced(search);

  const filters = new URLSearchParams({ page: String(page) });
  if (settledSearch) filters.set('search', settledSearch);
  if (category) filters.set('category', category);
  if (type) filters.set('type', type);

  const documents = useQuery({
    queryKey: ['documents', filters.toString()],
    queryFn: () => listDocuments(filters),
    placeholderData: keepPreviousData, // keep the old results on screen while new ones load
  });

  const canUpload = !me?.isDemo;
  const filtering = Boolean(settledSearch || category || type);

  function chooseView(next: string) {
    localStorage.setItem('view', next);
    setView(next);
  }

  function clearFilters() {
    setSearch('');
    setCategory('');
    setType('');
    setPage(1);
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    addFiles([...event.dataTransfer.files]);
  }

  return (
    <div
      className="relative min-h-dvh"
      onDragOver={(event) => {
        if (canUpload && event.dataTransfer.types.includes('Files')) {
          event.preventDefault(); // without this the browser would open the file instead
          setDragging(true);
        }
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={canUpload ? handleDrop : undefined}
    >
      <PageHeader title="Vault">
        {canUpload && (
          <>
            <input
              ref={fileInput}
              id="file-input"
              type="file"
              multiple
              hidden
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(event) => {
                addFiles([...(event.target.files ?? [])]);
                event.target.value = ''; // so the same file can be chosen again
              }}
            />
            <Button onClick={() => fileInput.current?.click()}>Upload documents</Button>
          </>
        )}
      </PageHeader>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <UploadStatus uploads={uploads} onClose={clearUploads} />

        <div className="mb-8 flex flex-wrap gap-3">
          <input
            type="search"
            aria-label="Search by name"
            placeholder="Search by name"
            maxLength={150}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className={`${field} min-w-52 flex-1`}
          />
          <select
            aria-label="Category"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
            className={field}
          >
            <option value="">All categories</option>
            {Object.entries(CATEGORIES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <select
            aria-label="File type"
            value={type}
            onChange={(event) => {
              setType(event.target.value);
              setPage(1);
            }}
            className={field}
          >
            <option value="">All types</option>
            <option value="pdf">PDF</option>
            <option value="image">Images</option>
          </select>
          <div role="group" aria-label="View" className="flex rounded-xl border border-line bg-panel p-1">
            {['gallery', 'list'].map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={view === option}
                onClick={() => chooseView(option)}
                className="min-h-11 cursor-pointer rounded-lg px-4 capitalize aria-pressed:bg-wash aria-pressed:font-semibold"
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {documents.isPending && <p role="status">Loading your documents…</p>}

        {documents.isError && (
          <div role="alert" className="grid justify-items-start gap-4">
            <p>Your documents could not be loaded. Check your connection, then try again.</p>
            <Button look="quiet" onClick={() => documents.refetch()}>
              Try again
            </Button>
          </div>
        )}

        {documents.data?.total === 0 &&
          (filtering ? (
            <div className="grid justify-items-start gap-4">
              <p>No documents match your search.</p>
              <Button look="quiet" onClick={clearFilters}>
                Clear search and filters
              </Button>
            </div>
          ) : (
            <div className="rounded-3xl bg-wash px-6 py-16 text-center">
              <h2 className="text-2xl font-light">Your vault is empty</h2>
              <p className="mt-2 text-soft">
                Drop files anywhere on this page, or use Upload documents. PDF, JPG or PNG, up to 10 MB
                each.
              </p>
            </div>
          ))}

        {documents.data && documents.data.total > 0 && (
          <>
            {view === 'list' ? (
              <DocumentList documents={documents.data.items} />
            ) : (
              <DocumentGallery documents={documents.data.items} />
            )}
            {(documents.data.pages > 1 || page > 1) && (
              <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-5">
                <Button look="quiet" disabled={page === 1} onClick={() => setPage(page - 1)}>
                  Previous
                </Button>
                <span>
                  Page {page} of {documents.data.pages}
                </span>
                <Button
                  look="quiet"
                  disabled={page >= documents.data.pages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </nav>
            )}
          </>
        )}
      </main>

      {dragging && (
        <div className="pointer-events-none fixed inset-4 z-20 grid place-content-center rounded-3xl border-4 border-dashed border-coral bg-page/90 text-3xl font-light">
          Drop to upload
        </div>
      )}
    </div>
  );
}
