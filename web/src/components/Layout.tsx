import type { ReactNode } from 'react';
import { Link, Navigate, NavLink, Outlet } from 'react-router';
import { useMe } from '../lib/useMe';
import { Logo } from './art/Logo';
import { Message } from './Message';
import { Icon, type IconName } from './ui/Icon';
import { Waves } from './Waves';

const LINKS: { to: string; label: string; icon: IconName }[] = [
  { to: '/home', label: 'Home', icon: 'home' },
  { to: '/vault', label: 'Vault', icon: 'trunk' },
  { to: '/links', label: 'Shared links', icon: 'boat' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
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
    // On phones, the space at the end keeps the page clear of the navigation.
    <div className="pb-20 sm:pb-0">
      {me.data.isDemo && <DemoNotice />}
      <Outlet />
      <PhoneNavigation />
    </div>
  );
}

function DemoNotice() {
  return (
    <p className="bg-wash px-5 py-2 text-center text-[0.9375rem] text-balance">
      You are in the demo. These papers are made up.{' '}
      <Link to="/login" className="font-semibold text-teal underline underline-offset-4">
        Sign in to keep your own
      </Link>
    </p>
  );
}

/** Phones have the navigation at the bottom, close to the thumb. */
function PhoneNavigation() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-panel px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] sm:hidden"
    >
      {LINKS.map(({ to, label, icon }) => (
        <NavLink
          key={to}
          to={to}
          className="group grid min-h-14 content-center justify-items-center gap-1 text-[0.8125rem] font-medium text-soft aria-[current=page]:font-semibold aria-[current=page]:text-ink"
        >
          <span className="rounded-full px-4 py-0.5 transition duration-150 group-aria-[current=page]:bg-wash group-aria-[current=page]:text-teal">
            <Icon name={icon} />
          </span>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

function TopBar() {
  return (
    <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-2.5 sm:px-8">
      <Link to="/home" className="flex min-h-11 items-center">
        <Logo />
      </Link>
      <nav aria-label="Main" className="-mr-4 hidden sm:flex">
        {LINKS.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className="flex min-h-11 items-center rounded-full px-4 transition duration-150 hover:bg-white/12 aria-[current=page]:bg-white/15 aria-[current=page]:font-semibold"
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

/** Only the navigation. The page writes its own title below it. */
export function ShortHeader() {
  return (
    <header className="bg-deep text-white">
      <TopBar />
    </header>
  );
}

/** The deep teal top of a page, with the navigation and the page title. */
export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="relative bg-deep text-white">
      <TopBar />
      <div className="relative z-10 mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-5 pt-5 pb-24 sm:px-8 sm:pt-8 sm:pb-28">
        {/* There is always room for two lines, so nothing jumps when the title changes. */}
        <h1 className="flex min-h-[2.2em] max-w-[13em] items-end text-4xl leading-[1.1] font-light tracking-tight text-balance break-words sm:text-5xl">
          {title}
        </h1>
        {children}
      </div>
      <Waves />
    </header>
  );
}
