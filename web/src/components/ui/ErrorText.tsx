import type { ReactNode } from 'react';
import { Icon } from './Icon';

/** Says what went wrong and what to do. Red on the page; dark with the same icon inside a folder. */
export function ErrorText({ id, className = '', children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <div id={id} role="alert" className={`flex gap-2 font-medium text-danger ${className}`}>
      <Icon name="alert" />
      <div className="min-w-0 break-words">{children}</div>
    </div>
  );
}

/** For a part of a page that did not load. */
export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <ErrorText>
      {what} did not load. Check your connection, then{' '}
      <button type="button" onClick={onRetry} className="cursor-pointer font-semibold underline underline-offset-4">
        try again
      </button>
      .
    </ErrorText>
  );
}
