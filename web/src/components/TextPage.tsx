import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router';
import { LegalLinks } from './LegalLinks';
import { Waves } from './Waves';

type Props = { title: string; updated: string; children: ReactNode };

/** A public page with a lot of text, such as the privacy policy. */
export function TextPage({ title, updated, children }: Props) {
  // Coming from a link at the bottom of another page, start reading at the top.
  // The braces matter: newer browsers return a promise from scrollTo, and React would treat it as a clean-up function.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [title]);

  return (
    <>
      <header className="relative bg-deep text-white">
        <div className="mx-auto max-w-3xl px-5 pt-3 pb-28 sm:px-8">
          <Link to="/" className="inline-block py-2 text-lg font-semibold">
            Document Vault
          </Link>
          <h1 className="mt-8 text-4xl leading-[1.1] font-light tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 text-white/85">Last updated: {updated}</p>
        </div>
        <Waves />
      </header>
      <main className="mx-auto grid max-w-3xl gap-9 px-5 py-10 sm:px-8">{children}</main>
      <footer className="bg-wash">
        <div className="mx-auto max-w-3xl px-5 py-6 sm:px-8">
          <LegalLinks />
        </div>
      </footer>
    </>
  );
}

export function TextSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid max-w-[65ch] gap-3 [&_li]:mt-1.5 [&_ul]:list-disc [&_ul]:pl-5">
      <h2 className="text-xl font-medium">{title}</h2>
      {children}
    </section>
  );
}
