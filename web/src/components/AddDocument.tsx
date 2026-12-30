import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type DragEvent } from 'react';
import { useNavigate } from 'react-router';
import { ApiError, CATEGORIES, updateDocument, uploadDocument, type Category } from '../lib/api';
import { plural } from '../lib/format';
import { Button } from './Button';
import { Dialog } from './ui/Dialog';
import { ErrorText } from './ui/ErrorText';
import { Choices, TextField } from './ui/fields';

const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const CATEGORY_CHOICES = (Object.entries(CATEGORIES) as [Category, string][]).map(([value, label]) => ({
  value,
  label,
}));

type Problem = { fileName: string; text: string };

/** The window for adding one or more files. One file can get its own name; the category counts for all. */
export function AddDocument({ dropped, onClose }: { dropped: File[]; onClose: () => void }) {
  const [files, setFiles] = useState(dropped);
  const [name, setName] = useState(() => nameOf(dropped));
  const [category, setCategory] = useState<Category>('OTHER');
  const [progress, setProgress] = useState('');
  const [problems, setProblems] = useState<Problem[]>([]);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  function choose(chosen: File[]) {
    if (chosen.length > 0) {
      setFiles(chosen);
      setName(nameOf(chosen));
      setProblems([]);
    }
  }

  /** Sends the files one after another. The ones that fail stay in the window, with the reason. */
  async function addAll() {
    const failed: File[] = [];
    const found: Problem[] = [];

    for (const [index, file] of files.entries()) {
      const count = files.length > 1 ? `${index + 1} of ${files.length}, ` : '';
      setProgress(`Adding… ${count}0%`);
      try {
        // The server checks the size too. Checking here saves a pointless 10 MB upload.
        if (file.size > MAX_FILE_BYTES) {
          throw new ApiError(413, 'The file is larger than 10 MB');
        }
        const added = await uploadDocument(file, (percent) => setProgress(`Adding… ${count}${percent}%`));
        // The upload takes only the file, so the name and category are saved right after it.
        const newName = files.length === 1 && name.trim() ? name.trim() : undefined;
        await updateDocument(added.id, { name: newName, category }).catch(() => {
          found.push({ fileName: file.name, text: 'It was added, but without your name and category. Set them on its page.' });
        });
      } catch (error) {
        failed.push(file);
        found.push({ fileName: file.name, text: explain(error) });
      }
    }
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['documents'] }),
      queryClient.invalidateQueries({ queryKey: ['me'] }), // the storage used
    ]);
    setFiles(failed);
    setProblems(found);
    if (found.length === 0) {
      onClose();
      navigate('/vault');
    }
  }
  const adding = useMutation({ mutationFn: addAll });

  return (
    <Dialog title="Add document" busy={adding.isPending} onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          adding.mutate();
        }}
        className="grid gap-5"
      >
        <DropZone files={files} disabled={adding.isPending} onFiles={choose} />
        {files.length < 2 && (
          <TextField
            label="Name"
            placeholder="Water bill, December"
            maxLength={150}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        )}
        <Choices legend="Category" options={CATEGORY_CHOICES} value={category} onChange={setCategory} />
        {problems.length > 0 && (
          <ErrorText>
            {problems.map(({ fileName, text }) => (
              <p key={fileName}>
                <span className="font-semibold">{fileName}:</span> {text}
              </p>
            ))}
          </ErrorText>
        )}
        <Button type="submit" className="sm:min-h-10" disabled={files.length === 0} loading={adding.isPending && progress}>
          {files.length > 1 ? `Add ${plural(files.length, 'document')}` : 'Add document'}
        </Button>
      </form>
    </Dialog>
  );
}

type DropZoneProps = { files: File[]; disabled: boolean; onFiles: (files: File[]) => void };

function DropZone({ files, disabled, onFiles }: DropZoneProps) {
  function drop(event: DragEvent) {
    event.preventDefault();
    if (!disabled) onFiles([...event.dataTransfer.files]);
  }

  return (
    <label
      onDragOver={(event) => event.preventDefault()} // without this the browser would open the file instead
      onDrop={drop}
      className="relative grid min-h-26 cursor-pointer place-content-center gap-0.5 rounded-xl border-2 border-dashed border-[#5b6bb0] bg-sheet px-4 py-3 text-center text-sheet-ink focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-ink"
    >
      <input
        id="file-input"
        type="file"
        multiple
        disabled={disabled}
        accept=".pdf,.jpg,.jpeg,.png"
        className="sr-only"
        onChange={(event) => {
          onFiles([...(event.target.files ?? [])]);
          event.target.value = ''; // so the same file can be chosen again
        }}
      />
      <span className="line-clamp-3 font-semibold break-all">
        {files.length > 0 ? files.map((file) => file.name).join(', ') : 'Drop a PDF or photo here, or choose a file'}
      </span>
      <span className="text-sm">{files.length > 0 ? 'Choose something else' : 'PDF, JPG or PNG, up to 10 MB each'}</span>
    </label>
  );
}

/** "Rent.pdf" becomes "Rent". Several files keep their own names. */
function nameOf(files: File[]): string {
  return files.length === 1 ? files[0].name.replace(/\.[^.]+$/, '').slice(0, 150) : '';
}

/** The server explains what is wrong with a file. Anything else is a connection problem for the reader. */
function explain(error: unknown): string {
  return error instanceof ApiError && error.status < 500 && error.message
    ? `${error.message}.`
    : 'Check your connection, then try again.';
}
