import type { ReactNode } from 'react';
import { buttonClass } from './Button';
import { Folder } from './Folder';
import { PaperLines } from './PaperSheet';

/** The words, the sign-in button and the two folders that explain the colours. For the front page and sign-in. */
export function Welcome({ children }: { children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-14 gap-y-10 py-10 sm:py-14">
      <div className="min-w-0 flex-1 basis-80 sm:max-w-md">
        <h1 className="page-title">
          Share a paper.
          <br />
          The link closes itself.
        </h1>
        <p className="mt-3 max-w-[30em] text-[17px]">
          Keep your papers in one safe place, and choose how long each link stays open.
        </p>
        {children}
        {/* A normal link, not fetch: the browser itself must travel to Google. */}
        <a href="/api/auth/google" className={`mt-6 w-full max-w-72 sm:min-h-11 sm:text-[15px] ${buttonClass()}`}>
          <GoogleLogo />
          Continue with Google
        </a>
        <p className="mt-6 max-w-[34em] text-sm text-muted">
          Only you can open your files unless you share a link. They are not end-to-end encrypted, which means our server
          is able to read them.
        </p>
      </div>
      <div className="w-full max-w-90">
        <Folder live={false} className="w-[78%]" front="min-h-30 px-5 pt-3.5" back={<Lines className="h-13" />}>
          <p className="text-xl font-bold tracking-[-0.02em]">Only you</p>
          <p className="text-sm">A blue folder is private.</p>
        </Folder>
        <Folder
          live
          className="relative -mt-9 ml-auto w-[92%]"
          front="flex min-h-34 flex-col justify-between px-5 py-4"
          back={<Lines className="h-18" />}
        >
          <div>
            <p className="text-3xl font-bold tracking-[-0.03em]">1 hour left</p>
            <p className="font-medium">1 of 3 downloads left</p>
          </div>
          <p className="text-sm">An orange folder has a link open.</p>
        </Folder>
      </div>
    </div>
  );
}

function Lines({ className }: { className: string }) {
  return (
    <div aria-hidden="true" className={`px-[7%] pt-3 ${className}`}>
      <div className="h-full overflow-hidden bg-sheet px-5 pt-3.5">
        <PaperLines />
      </div>
    </div>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="size-4.5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.8 7.2l7.700 6C44.400 38 47 32 47 24.600z" />
      <path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600l8-6.200z" />
      <path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z" />
    </svg>
  );
}
