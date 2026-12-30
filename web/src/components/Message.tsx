import { Button } from './Button';
import { FolderIcon } from './Folder';

type Props = { title: string; text?: string; action?: { label: string; onClick: () => void } };

/** A full-page message for loading, errors and missing pages. */
export function Message({ title, text, action }: Props) {
  return (
    <main className="grid min-h-[70dvh] place-content-center justify-items-center px-5 py-12 text-center">
      <FolderIcon className="w-14" />
      <h1 role="status" className="page-title mt-5">
        {title}
      </h1>
      {text && <p className="mt-2 max-w-[42ch] text-balance text-muted">{text}</p>}
      {action && (
        <Button className="mt-5" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </main>
  );
}
