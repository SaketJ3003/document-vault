import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState, type DragEvent } from 'react';
import { Link } from 'react-router';
import { CATEGORY_CHOICES } from '../components/AddDocument';
import { Button } from '../components/Button';
import { Folder, FolderIcon, FolderShape } from '../components/Folder';
import { useAddDocument } from '../components/Layout';
import { PaperSheet } from '../components/PaperSheet';
import { LoadError } from '../components/ui/ErrorText';
import { Choices, fieldClass } from '../components/ui/fields';
import { Icon } from '../components/ui/Icon';
import { CATEGORIES, listDocuments, type VaultDocument } from '../lib/api';
import { describeFile, formatBytes, formatDate, timeLeft } from '../lib/format';
import { useDebounced } from '../lib/useDebounced';
import { useLinks } from '../lib/useLinks';
import { useMe } from '../lib/useMe';

const VIEWS = [
  { value: 'folders', label: 'Folders' },
  { value: 'list', label: 'List' },
];

/** A paper and what its link says: "1 hour left", "Only you", or nothing while that is not known. */
type Row = { document: VaultDocument; live: boolean; status: string };

export function VaultPage() {
  const { data: me } = useMe();
  const openAdd = useAddDocument();
  const { open, now } = useLinks();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [view, setView] = useState(() => (localStorage.getItem('view') === 'list' ? 'list' : 'folders'));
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
  const rows: Row[] = (documents.data?.items ?? []).map((document) => {
    const link = open?.find((other) => other.document.id === document.id); // the one that ends first
    return { document, live: Boolean(link), status: link ? timeLeft(link.expiresAt, now) : open ? 'Only you' : '' };
  });

  function chooseView(next: string) {
    localStorage.setItem('view', next);
    setView(next);
  }

  /** Every filter starts again at the first page. */
  function filter(change: () => void) {
    change();
    setPage(1);
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    openAdd([...event.dataTransfer.files]);
  }

  return (
    <div
      className="min-h-[85dvh]"
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes('Files')) {
          event.preventDefault(); // without this the browser would open the file instead
          setDragging(true);
        }
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={handleDrop}
    >
      <main className="page-width pt-6 pb-14">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <h1 className="page-title">Vault</h1>
          <input
            type="search"
            aria-label="Search by name"
            placeholder="Search by name"
            maxLength={150}
            value={search}
            onChange={(event) => filter(() => setSearch(event.target.value))}
            className={`${fieldClass} sm:max-w-72`}
          />
        </div>
        <div className="mt-4 mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 sm:mt-6">
          <Choices
            legend="Category"
            hideLegend
            options={[{ value: '', label: 'All' }, ...CATEGORY_CHOICES]}
            value={category}
            onChange={(value) => filter(() => setCategory(value))}
          />
          <div className="flex gap-1.5">
            <TypeSelect value={type} onChange={(value) => filter(() => setType(value))} />
            <Choices legend="View" hideLegend options={VIEWS} value={view} onChange={chooseView} />
          </div>
        </div>

        {documents.isPending && <Loading />}
        {documents.isError && <LoadError what="Your papers" onRetry={() => documents.refetch()} />}
        {documents.data?.total === 0 && (
          <Nothing
            searching={Boolean(settledSearch || type)}
            inCategory={Boolean(category)}
            onAdd={() => openAdd()}
            onClear={() =>
              filter(() => {
                setSearch('');
                setCategory('');
                setType('');
              })
            }
          />
        )}
        {rows.length > 0 && (view === 'list' ? <PaperTable rows={rows} /> : <FolderGrid rows={rows} />)}
        {documents.data && (documents.data.pages > 1 || page > 1) && (
          <Pages page={page} pages={documents.data.pages} onChange={setPage} />
        )}
        {me && (
          <p className="mt-7 text-sm text-muted">
            {formatBytes(me.storageUsedBytes)} of {formatBytes(me.storageLimitBytes)} used
          </p>
        )}
      </main>
      {dragging && (
        <div className="pointer-events-none fixed inset-3 z-30 grid place-content-center rounded-[20px] border-3 border-dashed border-dash bg-page/95 text-center">
          <p className="page-title">Drop your papers here</p>
        </div>
      )}
    </div>
  );
}

const grid = 'grid grid-cols-2 gap-x-4 gap-y-5 min-[60rem]:grid-cols-4 sm:grid-cols-3 sm:gap-5';

function FolderGrid({ rows }: { rows: Row[] }) {
  return (
    <ul className={grid}>
      {rows.map(({ document, live, status }) => (
        <li key={document.id} className="flex min-w-0">
          <Link to={`/documents/${document.id}`} className="group flex min-w-0 flex-1 rounded-[14px]">
            <Folder
              live={live}
              className="min-w-0 flex-1"
              front="flex min-h-28 flex-col justify-between gap-3 px-3.5 py-3"
              back={<PaperSheet document={document} className="h-16" />}
            >
              <span>
                <span className="line-clamp-2 text-base leading-[1.15] font-bold tracking-[-0.01em] break-words underline-offset-4 group-hover:underline">
                  {document.name}
                </span>
                <span className="text-sm">{describeFile(document)}</span>
              </span>
              <span className="min-h-[1.4em] font-bold">{status}</span>
            </Folder>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Below 720px only the name and the link have a column. The rest moves under the name. */
function PaperTable({ rows }: { rows: Row[] }) {
  const onlyWide = 'max-sm:hidden';
  return (
    <table className="w-full text-left [&_td]:py-2.5 [&_td]:pr-3 [&_th]:py-2 [&_th]:pr-3">
      <thead>
        <tr className="border-b-[1.5px] border-ink text-sm text-muted *:font-normal">
          <th scope="col">Paper</th>
          <th scope="col" className={onlyWide}>
            Category
          </th>
          <th scope="col" className={onlyWide}>
            File
          </th>
          <th scope="col" className={onlyWide}>
            Added
          </th>
          <th scope="col">Link</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ document, live, status }) => (
          <tr key={document.id} className="relative border-b border-line hover:bg-ink/5">
            <td className="w-2/5 max-sm:w-auto">
              <span className="flex items-center gap-3">
                <FolderIcon live={live} />
                <span className="min-w-0">
                  {/* The link covers the whole row. */}
                  <Link
                    to={`/documents/${document.id}`}
                    className="line-clamp-2 font-bold break-words after:absolute after:inset-0"
                  >
                    {document.name}
                  </Link>
                  <span className="block text-sm text-muted sm:hidden">
                    {CATEGORIES[document.category]}, {describeFile(document)}
                  </span>
                </span>
              </span>
            </td>
            <td className={onlyWide}>{CATEGORIES[document.category]}</td>
            <td className={onlyWide}>{describeFile(document)}</td>
            <td className={onlyWide}>{formatDate(document.createdAt)}</td>
            <td className="font-semibold whitespace-nowrap">{status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TypeSelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="relative">
      <select
        aria-label="File type"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 cursor-pointer appearance-none rounded-[10px] border-[1.5px] border-ink bg-page pr-8 pl-3 text-base font-semibold sm:min-h-9 sm:text-sm"
      >
        <option value="">All files</option>
        <option value="pdf">PDF</option>
        <option value="image">Images</option>
      </select>
      <Icon name="down" className="pointer-events-none absolute inset-y-0 right-2.5 my-auto size-3.5" />
    </div>
  );
}

type NothingProps = { searching: boolean; inCategory: boolean; onAdd: () => void; onClear: () => void };

function Nothing({ searching, inCategory, onAdd, onClear }: NothingProps) {
  if (!searching && !inCategory) {
    return (
      <button
        type="button"
        onClick={onAdd}
        className="grid min-h-44 w-full max-w-72 cursor-pointer place-content-center gap-1 rounded-[14px] border-2 border-dashed border-dash p-4 transition-colors duration-150 hover:bg-ink/5"
      >
        <span className="font-semibold">Add your first paper</span>
        <span className="text-sm text-muted">PDF, JPG or PNG, up to 10 MB each</span>
      </button>
    );
  }
  return (
    <div className="py-8">
      <h2 className="section-title">
        {searching ? 'No paper with that name.' : 'No papers here yet. Add a document to start this folder.'}
      </h2>
      <Button look="second" className="mt-4" onClick={onClear}>
        Show all papers
      </Button>
    </div>
  );
}

function Pages({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  return (
    <nav aria-label="Pages" className="mt-8 flex items-center gap-4">
      <Button look="second" disabled={page === 1} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      <span>
        Page {page} of {pages}
      </span>
      <Button look="second" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next
      </Button>
    </nav>
  );
}

function Loading() {
  return (
    <div className={grid}>
      <p role="status" className="sr-only">
        Loading your papers…
      </p>
      {[1, 2, 3, 4].map((number) => (
        <FolderShape key={number} className="h-48" />
      ))}
    </div>
  );
}
