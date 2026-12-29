import { Link, Navigate } from 'react-router';
import { DemoButton } from '../components/DemoButton';
import { DrainingLink } from '../components/DrainingLink';
import { LegalLinks } from '../components/LegalLinks';
import { Waves } from '../components/Waves';
import { useMe } from '../lib/useMe';

const FEATURES = [
  {
    title: 'Every link has an end',
    text: 'Choose how long a link works and how many times the file can be downloaded. When either runs out, the link stops immediately.',
  },
  {
    title: 'You can see what happened',
    text: 'Each link keeps a history: when it was opened, when the file was downloaded, and when somebody typed a wrong password.',
  },
  {
    title: 'You can change your mind',
    text: 'Cancel a link at any time. Add a password for sensitive documents, and the link locks after five wrong attempts.',
  },
];

export function LandingPage() {
  const me = useMe();

  if (me.data) {
    return <Navigate to="/home" replace />;
  }

  return (
    <>
      <header className="relative bg-deep text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-8">
          <p className="py-2 text-lg font-semibold">Document Vault</p>
          <Link to="/login" className="py-3 underline-offset-8 hover:underline">
            Sign in
          </Link>
        </div>
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-32 sm:px-8 md:grid-cols-[1.25fr_1fr] md:pt-14">
          <div>
            <h1 className="text-5xl leading-[1.05] font-light tracking-tight text-balance sm:text-6xl">
              Share a document, not your control over it
            </h1>
            <p className="mt-6 max-w-[34em] text-lg text-white/85">
              Keep marksheets, bills, insurance and rent agreements in one place. Send them through links
              that run out by themselves.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <DemoButton />
              <span className="text-white/85">No account needed</span>
            </div>
          </div>
          <div className="flex justify-center md:justify-end">
            <DrainingLink />
          </div>
        </div>
        <Waves />
      </header>

      <main className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <h2 className="sr-only">What it does</h2>
        <ul>
          {FEATURES.map(({ title, text }) => (
            <li
              key={title}
              className="grid gap-x-12 gap-y-3 border-b border-line py-9 first:pt-0 md:grid-cols-[1fr_1.25fr]"
            >
              <h3 className="text-3xl leading-tight font-light tracking-tight">{title}</h3>
              <p className="max-w-[60ch] text-lg text-soft">{text}</p>
            </li>
          ))}
        </ul>
      </main>

      <footer className="bg-wash">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <h2 className="text-xl font-medium">What we can and cannot promise</h2>
          <p className="mt-3 max-w-[65ch]">
            Your files are private: only you can open them, unless you share a link. They are not
            end-to-end encrypted, so our server is able to read them. A link cannot take back a file that
            somebody has already downloaded.
          </p>
          <LegalLinks className="mt-6" />
        </div>
      </footer>
    </>
  );
}
