import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { CATEGORIES, deleteDocument, fileUrl, updateDocument, type Category, type VaultDocument } from '../lib/api';
import { formatDate } from '../lib/format';
import { CATEGORY_CHOICES } from './AddDocument';
import { Button } from './Button';
import { ConfirmButton } from './ConfirmButton';
import { closeDialog, Dialog } from './ui/Dialog';
import { ErrorText } from './ui/ErrorText';
import { Choices, TextField } from './ui/fields';

/** The facts below the folder, with the buttons to change or delete the paper. */
export function DocumentDetails({ document, pages = 1 }: { document: VaultDocument; pages?: number }) {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <section aria-label="Details" className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
      <dl className="flex flex-wrap gap-x-8 gap-y-3">
        <Fact label="Category">{CATEGORIES[document.category]}</Fact>
        <Fact label="Added">{formatDate(document.createdAt)}</Fact>
        {pages > 1 && <Fact label="Pages">{pages}</Fact>}
        <Fact label="Whole file">
          <a href={fileUrl(document.id)} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:decoration-2">
            Open
          </a>
        </Fact>
      </dl>
      <div className="flex flex-wrap items-center gap-2">
        <p role="status" className="mr-2 font-semibold empty:hidden">
          {saved && 'Changes saved'}
        </p>
        <Button
          look="second"
          onClick={() => {
            setSaved(false);
            setEditing(true);
          }}
        >
          Edit details
        </Button>
        <DeleteDocument document={document} />
      </div>
      {editing && <EditWindow document={document} onSaved={() => setSaved(true)} onClose={() => setEditing(false)} />}
    </section>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  );
}

type EditWindowProps = { document: VaultDocument; onSaved: () => void; onClose: () => void };

function EditWindow({ document, onSaved, onClose }: EditWindowProps) {
  const [name, setName] = useState(document.name);
  const [category, setCategory] = useState<Category>(document.category);
  const queryClient = useQueryClient();
  const saving = useMutation({
    mutationFn: () => updateDocument(document.id, { name, category }),
    onSuccess: (changed) => {
      queryClient.setQueryData(['document', changed.id], changed);
      onSaved();
      onClose();
      queryClient.invalidateQueries({ queryKey: ['links'] }); // links show the name too
      return queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });

  return (
    <Dialog title="Edit details" onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          saving.mutate();
        }}
        className="grid gap-5"
      >
        <TextField
          label="Name"
          required
          autoFocus
          maxLength={150}
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={name.trim() ? undefined : 'Give the document a name.'}
        />
        <Choices legend="Category" options={CATEGORY_CHOICES} value={category} onChange={setCategory} />
        {saving.isError && <ErrorText>Your changes were not saved. Check your connection, then try again.</ErrorText>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={!name.trim()} loading={saving.isPending && 'Saving…'}>
            Save changes
          </Button>
          <Button look="second" onClick={closeDialog}>
            Cancel
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function DeleteDocument({ document }: { document: VaultDocument }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return (
    <ConfirmButton
      label="Delete document"
      look="dangerText"
      className="-mr-1.5"
      question={`Delete “${document.name}”?`}
      text="The file is removed for good and its share links stop working. This cannot be undone."
      confirm="Delete"
      working="Deleting…"
      keep="Keep it"
      action={async () => {
        await deleteDocument(document.id);
        await navigate('/vault');
        queryClient.removeQueries({ queryKey: ['document', document.id] });
        queryClient.removeQueries({ queryKey: ['picture', document.id] });
        await queryClient.invalidateQueries();
      }}
    />
  );
}
