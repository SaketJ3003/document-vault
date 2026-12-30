import { useState } from 'react';
import { Navigate, NavLink, Outlet, useOutletContext } from 'react-router';
import { useMe } from '../lib/useMe';
import { AddDocument } from './AddDocument';
import { Button } from './Button';
import { Logo } from './Logo';
import { Message } from './Message';
import { Icon } from './ui/Icon';

const LINKS = [
  { to: '/home', label: 'Home' },
  { to: '/vault', label: 'Vault' },
  { to: '/links', label: 'Shared links', short: 'Links' },
  { to: '/settings', label: 'Settings' },
];

/** Opens the "Add document" window. Files that were dropped on the page are already in it. */
type OpenAdd = (files?: File[]) => void;

/** For pages inside the layout. */
export const useAddDocument = () => useOutletContext<OpenAdd>();

/** Shows pages only to signed-in people. The server checks again on every request. */
export function Layout() {
  const me = useMe();
  const [adding, setAdding] = useState<File[]>(); // empty while the window is closed
  const openAdd: OpenAdd = (files = []) => setAdding(files);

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
    // On phones, the space at the end keeps the page clear of the navigation.
    <div className="pb-20 sm:pb-0">
      <header className="page-width flex items-center justify-between gap-6 pt-4 pb-2">
        <Logo to="/home" />
        <nav aria-label="Main" className="ml-auto hidden gap-5 sm:flex">
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className="flex min-h-9 items-center font-medium decoration-2 underline-offset-[6px] hover:underline aria-[current=page]:underline"
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <Button aria-label="Add document" className="w-11 sm:w-auto" onClick={() => openAdd()}>
          <Icon name="plus" className="size-5 sm:hidden" />
          <span className="hidden sm:inline">Add document</span>
        </Button>
      </header>
      <Outlet context={openAdd} />
      <PhoneNavigation />
      {adding && <AddDocument dropped={adding} onClose={() => setAdding(undefined)} />}
    </div>
  );
}

/** Phones have the navigation at the bottom, close to the thumb. */
function PhoneNavigation() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 gap-1 bg-night px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] text-white sm:hidden"
    >
      {LINKS.map(({ to, label, short }) => (
        <NavLink
          key={to}
          to={to}
          className="grid min-h-12 place-items-center rounded-[10px] text-sm font-semibold -outline-offset-4 aria-[current=page]:bg-[#e8edfb] aria-[current=page]:text-[#131d45]"
        >
          {short ?? label}
        </NavLink>
      ))}
    </nav>
  );
}
