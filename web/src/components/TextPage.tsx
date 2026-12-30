import { useEffect, type ReactNode } from 'react';
import { LegalLinks } from './LegalLinks';
import { Logo } from './Logo';

type Props = { title: string; updated: string; children: ReactNode };

/** A public page with a lot of text, such as the privacy policy. */
export function TextPage({ title, updated, children }: Props) {
  // Coming from a link at the bottom of another page, start reading at the top.
  // The braces matter: newer browsers return a promise from scrollTo, and React would treat it as a clean-up function.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [title]);

  return (
    <div className="page-width pt-4 pb-5">
      <Logo />
      <main className="grid max-w-[70ch] gap-7 pt-6 pb-12">
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="mt-2 text-sm text-muted">Last updated: {updated}</p>
        </div>
        {children}
      </main>
      <footer className="border-t border-line pt-2">
        <LegalLinks />
      </footer>
    </div>
  );
}

export function TextSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-2 [&_li]:mt-1.5 [&_ul]:list-disc [&_ul]:pl-5">
      <h2 className="section-title">{title}</h2>
      {children}
    </section>
  );
}
