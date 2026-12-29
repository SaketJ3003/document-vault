import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { CATEGORIES, deleteDocument, updateDocument, type Category, type VaultDocument } from '../lib/api';
import { describeFile, formatDate } from '../lib/format';
import { Button } from './Button';
import { ConfirmButton } from './ConfirmButton';
import { Select, TextField } from './ui/fields';
import { Card, Notice } from './ui/surfaces';

/** Name and category as plain text. "Edit" turns them into fields. */
export function DocumentDetails({ document }: { document: VaultDocument }) {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState<boolean>(); // empty until the form was closed once

  return (
    <section aria-labelledby="details-title">
      <div className="mb-3 flex min-h-13 items-center justify-between gap-4">
        <h2 id="details-title" className="text-[1.625rem] font-semibold tracking-tight">
          Details
        </h2>
        {!editing && (
          <Button
            look="text"
            icon="edit"
            className="-mr-3"
            autoFocus={saved !== undefined} // the keyboard continues here after the form closes
            onClick={() => {
              setSaved(false);
              setEditing(true);
            }}
          >
            Edit
          </Button>
        )}
      </div>
      <Card>
        {editing ? (
          <EditForm
            document={document}
            onClose={(wasSaved) => {
              setSaved(wasSaved);
              setEditing(false);
            }}
          />
        ) : (
          <dl className="grid gap-4">
            <Fact label="Name" value={document.name} />
            <Fact label="Category" value={CATEGORIES[document.category]} />
            <Fact label="File" value={describeFile(document)} />
            <Fact label="Added" value={formatDate(document.createdAt)} />
          </dl>
        )}
        <p role="status" className="mt-4 font-semibold text-teal empty:hidden">
          {saved && 'Changes saved'}
        </p>
      </Card>
      <DeleteDocument document={document} />
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[6rem_1fr] gap-4">
      <dt className="text-soft">{label}</dt>
      <dd className="min-w-0 font-medium break-words">{value}</dd>
    </div>
  );
}

function EditForm({ document, onClose }: { document: VaultDocument; onClose: (saved: boolean) => void }) {
  const [name, setName] = useState(document.name);
  const [category, setCategory] = useState<Category>(document.category);
  const queryClient = useQueryClient();
  const saving = useMutation({
    mutationFn: () => updateDocument(document.id, { name, category }),
    onSuccess: async (saved) => {
      queryClient.setQueryData(['document', saved.id], saved);
      onClose(true);
      await queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });

  return (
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
      <Select label="Category" value={category} onChange={(event) => setCategory(event.target.value as Category)}>
        {Object.entries(CATEGORIES).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
      {saving.isError && (
        <Notice kind="error" title="Your changes were not saved">
          Check your connection, then try again.
        </Notice>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" look="quiet" disabled={!name.trim()} loading={saving.isPending}>
          Save changes
        </Button>
        <Button look="text" onClick={() => onClose(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function DeleteDocument({ document }: { document: VaultDocument }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return (
    <ConfirmButton
      label="Delete document"
      icon="trash"
      className="mt-3 -ml-3"
      question={`Delete “${document.name}”?`}
      text="The file is removed for good and its share links stop working. This cannot be undone."
      confirm="Delete"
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
