import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState, type DragEvent } from 'react';
import { AddDocument, AddDocumentInDemo } from '../components/AddDocument';
import { Trunk } from '../components/art/Trunk';
import { Button } from '../components/Button';
import { DocumentGallery, GallerySkeleton } from '../components/DocumentGallery';
import { DocumentList } from '../components/DocumentList';
import { ShortHeader } from '../components/Layout';
import { Choices } from '../components/ui/fields';
import { CategoryBadge, Icon } from '../components/ui/Icon';
import { Notice } from '../components/ui/surfaces';
import { CATEGORIES, listDocuments, type Category } from '../lib/api';
import { plural } from '../lib/format';
import { useDebounced } from '../lib/useDebounced';
import { useMe } from '../lib/useMe';
import { useUploads } from '../lib/useUploads';

const CATEGORY_CHIPS = [
  { value: '', label: 'All' },
  ...(Object.entries(CATEGORIES) as [Category, string][]).map(([value, label]) => ({
    value,
    label: (
      <>
        <CategoryBadge category={value} className="-ml-3 size-8 rounded-full" />
        {label}
      </>
    ),
  })),
];

const VIEWS = [
  { value: 'gallery', label: 'Show as pictures', icon: 'grid' },
  { value: 'list', label: 'Show as a list', icon: 'list' },
] as const;

export function VaultPage() {
  const { data: me } = useMe();
  const { uploads, addFiles, dismissFailed } = useUploads();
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
  const running = uploads.filter((upload) => !upload.error);
  const failed = uploads.filter((upload) => upload.error);
  const items = documents.data?.items ?? [];

  function chooseView(next: string) {
    localStorage.setItem('view', next);
    setView(next);
  }

  /** Every filter starts again at the first page. */
  function filter(change: () => void) {
    change();
    setPage(1);
  }

  function clearFilters() {
    filter(() => {
      setSearch('');
      setCategory('');
      setType('');
    });
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    addFiles([...event.dataTransfer.files]);
  }

  return (
    <div
      className="min-h-dvh"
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
      <ShortHeader />
      <main className="mx-auto max-w-6xl px-5 pt-7 pb-16 sm:px-8 sm:pt-10 sm:pb-24">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-5">
          <h1 className="mr-auto text-[2.6rem] leading-none font-light tracking-tight sm:text-5xl">Vault</h1>
          <SearchField value={search} onChange={(value) => filter(() => setSearch(value))} />
          {canUpload ? <AddDocument onFiles={addFiles} /> : <AddDocumentInDemo />}
        </div>

        <div className="mt-4 mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5 sm:mt-7 sm:mb-8 sm:gap-y-4">
          <Choices
            legend="Category"
            hideLegend
            look="chips"
            options={CATEGORY_CHIPS}
            value={category}
            onChange={(value) => filter(() => setCategory(value))}
          />
          <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
            <p role="status" className="mr-auto text-soft sm:sr-only">
              {documents.data && plural(documents.data.total, 'paper')}
            </p>
            <TypeSelect value={type} onChange={(value) => filter(() => setType(value))} />
            <div role="group" aria-label="View" className="flex rounded-full bg-wash p-1">
              {VIEWS.map(({ value, label, icon }) => (
                <button
                  key={value}
                  type="button"
                  aria-label={label}
                  aria-pressed={view === value}
                  onClick={() => chooseView(value)}
                  className="grid h-11 w-12 cursor-pointer place-items-center rounded-full text-soft transition duration-150 hover:text-teal aria-pressed:bg-panel aria-pressed:text-teal"
                >
                  <Icon name={icon} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {failed.length > 0 && (
          <div className="mb-8">
            <Notice
              kind="error"
              title={`${plural(failed.length, 'file')} could not be added`}
              action={
                <Button look="quiet" onClick={dismissFailed}>
                  OK
                </Button>
              }
            >
              {failed.map(({ id, fileName, error }) => (
                <span key={id} className="mt-1 block break-words">
                  <span className="font-medium text-ink">{fileName}:</span> {error}
                </span>
              ))}
            </Notice>
          </div>
        )}

        {documents.isPending && (
          <>
            <p role="status" className="sr-only">
              Loading your documents…
            </p>
            <GallerySkeleton count={8} />
          </>
        )}
        {documents.isError && (
          <Notice
            kind="error"
            title="Your papers did not load"
            action={
              <Button look="quiet" onClick={() => documents.refetch()}>
                Try again
              </Button>
            }
          >
            Check your connection, then try again.
          </Notice>
        )}
        {documents.data?.total === 0 && running.length === 0 && (
          filtering ? <NothingFound onClear={clearFilters} /> : <EmptyVault />
        )}
        {(items.length > 0 || running.length > 0) &&
          (view === 'list' ? (
            <DocumentList documents={items} uploads={running} />
          ) : (
            <DocumentGallery documents={items} uploads={running} />
          ))}
        {documents.data && (documents.data.pages > 1 || page > 1) && (
          <Pages page={page} pages={documents.data.pages} onChange={setPage} />
        )}
      </main>
      {dragging && <DropHere />}
    </div>
  );
}

function SearchField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="relative order-last w-full sm:order-none sm:w-72 lg:w-80">
      <Icon name="search" className="pointer-events-none absolute inset-y-0 left-5 my-auto size-5.5 text-teal" />
      <input
        type="search"
        aria-label="Search by name"
        placeholder="Search by name"
        maxLength={150}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-13 w-full rounded-full border-2 border-line bg-panel pr-5 pl-13 transition duration-150 placeholder:text-soft hover:border-teal"
      />
    </div>
  );
}

function TypeSelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="relative">
      <select
        aria-label="File type"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-13 cursor-pointer appearance-none rounded-full border-2 border-line bg-panel pr-12 pl-5 font-semibold transition duration-150 hover:border-teal"
      >
        <option value="">All files</option>
        <option value="pdf">PDF</option>
        <option value="image">Images</option>
      </select>
      <Icon name="down" className="pointer-events-none absolute inset-y-0 right-[18px] my-auto size-5 text-teal" />
    </div>
  );
}

function EmptyVault() {
  return (
    <div className="grid justify-items-center rounded-card bg-wash px-6 py-14 text-center">
      <Trunk papers={['MARKSHEET', 'INSURANCE']} className="w-56" />
      <h2 className="mt-7 text-3xl font-light tracking-tight">Your vault is empty</h2>
      <p className="mt-3 max-w-[44ch] text-soft">
        Drop your first papers anywhere on this page, or press “Add document”. PDF, JPG or PNG, up to 10 MB each.
      </p>
    </div>
  );
}

function NothingFound({ onClear }: { onClear: () => void }) {
  return (
    <div className="grid justify-items-center rounded-card bg-wash px-6 py-14 text-center">
      <Trunk className="w-44" />
      <h2 className="mt-7 text-3xl font-light tracking-tight">No documents match</h2>
      <p className="mt-3 text-soft">Try a shorter name or another category.</p>
      <Button look="quiet" className="mt-6" onClick={onClear}>
        Clear search and filters
      </Button>
    </div>
  );
}

function Pages({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  return (
    <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-5">
      <Button look="quiet" disabled={page === 1} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      <span>
        Page {page} of {pages}
      </span>
      <Button look="quiet" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next
      </Button>
    </nav>
  );
}

function DropHere() {
  return (
    <div className="pointer-events-none fixed inset-0 z-30 grid place-content-center justify-items-center gap-6 bg-deep p-8 text-center text-white">
      <Trunk papers={['RENT', 'BILL', 'MARKSHEET']} className="w-72 max-w-full" />
      <p className="text-4xl font-light tracking-tight">Drop your papers into the trunk</p>
    </div>
  );
}
