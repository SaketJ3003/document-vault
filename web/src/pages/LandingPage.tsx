import { Navigate } from 'react-router';
import { Folder } from '../components/Folder';
import { LegalLinks } from '../components/LegalLinks';
import { Logo } from '../components/Logo';
import { Welcome } from '../components/Welcome';
import { useMe } from '../lib/useMe';

const STEPS = [
  { live: false, status: 'Only you', title: 'Put a paper in', text: 'A marksheet, a bill or a rent agreement. Other users cannot open it.' },
  { live: true, status: '1 day left', title: 'Share it for a while', text: 'Choose how long the link works and how often the paper can be downloaded.' },
  { live: false, status: 'Only you', title: 'The link closes', text: 'When the time or the downloads run out, the paper is private again. You can also cancel sooner.' },
];

export function LandingPage() {
  const me = useMe();

  if (me.data) {
    return <Navigate to="/home" replace />;
  }

  return (
    <div className="page-width pt-4 pb-5">
      <Logo />
      <main>
        <Welcome />
        <section className="border-t-[1.5px] border-ink pt-6 pb-12">
          <h2 className="section-title">How it works</h2>
          <ol className="mt-5 grid gap-x-6 gap-y-8 sm:grid-cols-3">
            {STEPS.map(({ live, status, title, text }) => (
              <li key={title}>
                <Folder live={live} className="w-44" front="px-4 py-3">
                  <p className="font-bold">{status}</p>
                </Folder>
                <h3 className="mt-3.5 text-base font-bold">{title}</h3>
                <p className="mt-0.5 max-w-[36ch] text-muted">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-[70ch] text-sm text-muted">
            A link cannot take back a file that somebody has already downloaded.
          </p>
        </section>
      </main>
      <footer className="border-t border-line pt-2">
        <LegalLinks />
      </footer>
    </div>
  );
}
