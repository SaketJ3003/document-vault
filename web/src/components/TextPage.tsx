import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Logo } from './art/Logo';
import { LegalLinks } from './LegalLinks';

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
      <header className="bg-deep text-white">
        <div className="mx-auto max-w-3xl px-5 py-2.5 sm:px-8">
          <Link to="/" className="inline-flex min-h-11 items-center">
            <Logo />
          </Link>
        </div>
      </header>
      <main className="mx-auto grid max-w-3xl gap-10 px-5 pt-10 pb-16 sm:px-8 sm:pt-14">
        <div>
          <h1 className="text-[2.6rem] leading-[1.1] font-light tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-3 text-soft">Last updated: {updated}</p>
        </div>
        {children}
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto max-w-3xl px-5 py-6 sm:px-8">
          <LegalLinks />
        </div>
      </footer>
    </>
  );
}

export function TextSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid max-w-[65ch] gap-3 [&_li]:mt-2 [&_li]:marker:text-teal [&_ul]:list-disc [&_ul]:pl-5">
      <h2 className="text-[1.625rem] leading-tight font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}
