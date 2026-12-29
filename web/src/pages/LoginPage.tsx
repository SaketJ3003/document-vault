import { Link, Navigate, useSearchParams } from 'react-router';
import { DemoButton } from '../components/DemoButton';
import { LegalLinks } from '../components/LegalLinks';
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
    <div className="grid min-h-dvh grid-rows-[auto_1fr]">
      <header className="relative bg-deep text-white">
        <p className="mx-auto max-w-6xl px-5 py-5 text-lg font-semibold sm:px-8">
          <Link to="/">Document Vault</Link>
        </p>
        <h1 className="mx-auto max-w-[17em] px-5 pt-8 pb-56 text-center text-4xl leading-[1.1] font-light tracking-tight text-balance sm:text-5xl">
          Keep important documents close. Share them for only as long as needed.
        </h1>
        <Waves />
      </header>
      <main className="relative z-10 mx-auto -mt-36 w-full max-w-md px-5 pb-12">
        <div className="grid gap-5 rounded-3xl bg-panel p-8 shadow-[0_22px_50px_-26px_#063030]">
          <h2 className="text-2xl font-medium">Sign in</h2>
          {params.get('error') && (
            <p role="alert" className="rounded-xl bg-wash px-4 py-3">
              Google sign-in did not finish. Please try again.
            </p>
          )}
          {/* A normal link, not fetch: the browser itself must travel to Google. */}
          <a
            href="/api/auth/google"
            className="flex min-h-12 items-center justify-center gap-3 rounded-full border border-line bg-white px-6 font-semibold text-[#1f1f1f] transition hover:bg-[#f2f7f6]"
          >
            <GoogleLogo />
            Continue with Google
          </a>
          <DemoButton look="quiet" />
          <p className="text-sm text-soft">
            Only you can open your files unless you share a link. They are not end-to-end encrypted,
            which means our server is able to read them.
          </p>
        </div>
        <LegalLinks className="mt-5 justify-center" />
      </main>
    </div>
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
