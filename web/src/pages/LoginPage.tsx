import { Link, Navigate, useSearchParams } from 'react-router';
import { Logo } from '../components/art/Logo';
import { Trunk } from '../components/art/Trunk';
import { DemoButton } from '../components/DemoButton';
import { LegalLinks } from '../components/LegalLinks';
import { Notice } from '../components/ui/surfaces';
import { Waves } from '../components/Waves';
import { useMe } from '../lib/useMe';

export function LoginPage() {
  const me = useMe();
  const [params] = useSearchParams();

  // A demo visitor may still want to sign in with a real account.
  if (me.data && !me.data.isDemo) {
    return <Navigate to="/home" replace />;
  }

  return (
    <>
      <header className="relative bg-deep text-white">
        <div className="mx-auto max-w-6xl px-5 py-4 sm:px-8">
          <Link to="/" className="inline-flex min-h-11 items-center">
            <Logo />
          </Link>
        </div>
        <h1 className="px-5 pt-2 text-center text-[2.6rem] leading-[1.1] font-light tracking-tight sm:text-5xl">
          Open your trunk
        </h1>
        {/* The trunk stands in the shallow water, like on the landing page. */}
        <Trunk papers={['OTHER', 'BILL', 'MARKSHEET', 'RENT']} className="mx-auto mt-6 w-60 pb-7 sm:w-72" />
        <Waves />
      </header>
      <main className="mx-auto w-full max-w-md px-5 pt-6 pb-12">
        <div className="grid gap-4">
          {params.get('error') && (
            <Notice kind="error" title="Google sign-in did not finish">
              Please try again.
            </Notice>
          )}
          {/* A normal link, not fetch: the browser itself must travel to Google. Google asks for a white button. */}
          <a
            href="/api/auth/google"
            className="flex min-h-13 items-center justify-center gap-3 rounded-full border-2 border-teal bg-white px-7 font-semibold text-[#1f1f1f] transition duration-150 hover:bg-[#e2f0ee] active:scale-[0.98]"
          >
            <GoogleLogo />
            Continue with Google
          </a>
          <p className="mt-3 text-center text-soft">Just looking? The demo needs no account.</p>
          <DemoButton look="quiet" />
        </div>
        <p className="mt-6 text-center text-[0.9375rem] text-pretty text-soft">
          Only you can open your files unless you share a link. They are not end-to-end encrypted, which means our
          server is able to read them.
        </p>
        <LegalLinks className="mt-3 justify-center" />
      </main>
    </>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.8 7.2l7.7 6C44.4 38 47 32 47 24.6z" />
      <path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-8-6.2a24 24 0 0 0 0 21.6l8-6.2z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.2C6.500 42.600 14.600 48 24 48z" />
    </svg>
  );
}
