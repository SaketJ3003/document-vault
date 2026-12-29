import type { ReactNode } from 'react';
import { Link, Navigate, NavLink, Outlet } from 'react-router';
import { useMe } from '../lib/useMe';
import { Message } from './Message';
import { Waves } from './Waves';

const LINKS = [
  { to: '/home', label: 'Home' },
  { to: '/vault', label: 'Vault' },
  { to: '/links', label: 'Shared links' },
  { to: '/settings', label: 'Settings' },
];

/** Shows pages only to signed-in people. The server checks again on every request. */
export function Layout() {
  const me = useMe();

  if (me.isPending) {
    return <Message title="Opening your vault…" />;
  }
  if (me.isError) {
    return (
      <Message
        title="The server is not answering"
        text="Check your connection, then try again."
        action={{ label: 'Try again', onClick: () => me.refetch() }}
      />
    );
  }
  if (!me.data) {
    return <Navigate to="/login" replace />;
  }
  return (
    <>
      {me.data.isDemo && <DemoNotice />}
      <Outlet />
    </>
  );
}

function DemoNotice() {
  return (
    <p className="bg-wash px-5 py-2 text-center text-sm">
      You are in the demo. The documents are made up, and your copy is deleted after 2 hours.{' '}
      <Link to="/login" className="font-semibold underline underline-offset-4">
        Sign in to store your own
      </Link>
    </p>
  );
}

/** The deep teal top of a page, with the navigation and the page title. */
export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="relative bg-deep text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 px-5 py-3 sm:px-8">
        <Link to="/home" className="mr-auto py-2 text-lg font-semibold">
          Document Vault
        </Link>
        <nav aria-label="Main" className="-mx-3 flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className="px-3 py-3 underline-offset-8 hover:underline aria-[current=page]:font-semibold aria-[current=page]:underline"
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="relative z-10 mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-5 pt-8 pb-28 sm:px-8">
        <h1 className="max-w-[16em] text-4xl leading-[1.1] font-light tracking-tight text-balance break-words sm:text-5xl">
          {title}
        </h1>
        {children}
      </div>
      <Waves />
    </header>
  );
}
