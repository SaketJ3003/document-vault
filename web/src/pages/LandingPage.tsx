import { Link, Navigate } from 'react-router';
import homeDark from '../assets/home-dark.webp';
import homeLight from '../assets/home-light.webp';
import homePhoneDark from '../assets/home-phone-dark.webp';
import homePhoneLight from '../assets/home-phone-light.webp';
import { Logo } from '../components/art/Logo';
import { Trunk } from '../components/art/Trunk';
import { DemoButton } from '../components/DemoButton';
import { PauseButton, SailingBoat, useSailing } from '../components/landing/HeroScene';
import { Steps } from '../components/landing/Steps';
import { LegalLinks } from '../components/LegalLinks';
import { Waves } from '../components/Waves';
import { useMe } from '../lib/useMe';

const wide = 'mx-auto max-w-6xl px-5 sm:px-8';

export function LandingPage() {
  const me = useMe();

  if (me.data) {
    return <Navigate to="/home" replace />;
  }

  return (
    <>
      <Hero />
      <main>
        <section className={`${wide} pt-12 pb-20 sm:pt-16 sm:pb-28`}>
          <h2 className="text-4xl leading-[1.1] font-light tracking-tight text-balance sm:text-5xl">
            See every open link at a glance
          </h2>
          <p className="mt-5 max-w-[52ch] text-lg text-soft">
            Home shows what is shared, how long it has left, and when somebody opened or downloaded it.
          </p>
          <HomePicture />
        </section>

        <section className={`${wide} pb-20 sm:pb-28`}>
          <h2 className="mb-10 text-4xl leading-[1.1] font-light tracking-tight sm:text-5xl">
            How a paper travels
          </h2>
          <Steps />
        </section>

        <section className={`${wide} pb-20 sm:pb-28`}>
          <div className="grid items-center gap-x-12 gap-y-8 overflow-hidden rounded-card bg-deep px-7 pt-12 text-white sm:px-14 md:grid-cols-[1.2fr_1fr]">
            <div className="md:pb-14">
              <h2 className="text-4xl leading-[1.1] font-light tracking-tight text-balance sm:text-5xl">
                Open a trunk that is already packed
              </h2>
              <p className="mt-5 max-w-[40ch] text-lg text-white/85">
                The demo has made-up papers and links to play with. It is yours alone for 2 hours.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <DemoButton />
                <span className="text-white/85">No account needed</span>
              </div>
            </div>
            <Trunk
              papers={['OTHER', 'BILL', 'MARKSHEET', 'RENT']}
              className="mx-auto -mb-6 w-full max-w-72 md:max-w-none md:self-end"
            />
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className={`${wide} grid gap-x-12 gap-y-6 py-12 md:grid-cols-[1.2fr_1fr]`}>
          <p className="max-w-[60ch] text-soft">
            Your files are private: only you can open them, unless you share a link. They are not end-to-end
            encrypted, so our server is able to read them. A link cannot take back a file that somebody has already
            downloaded.
          </p>
          <LegalLinks className="md:justify-end" />
        </div>
      </footer>
    </>
  );
}

function Hero() {
  const sailing = useSailing();

  return (
    <header className="relative overflow-hidden bg-deep text-white">
      <div className={`${wide} flex items-center justify-between py-4`}>
        <Logo />
        <div className="-mr-5 flex items-center gap-1">
          <PauseButton {...sailing} />
          <Link
            to="/login"
            className="flex min-h-11 items-center rounded-full px-5 font-semibold transition duration-150 hover:bg-white/12"
          >
            Sign in
          </Link>
        </div>
      </div>
      <div className={`${wide} grid items-end gap-x-14 gap-y-8 pt-6 md:grid-cols-[1.25fr_1fr] md:pt-12`}>
        <div className="md:pb-64">
          <h1 className="text-[2.75rem] leading-[1.05] font-light tracking-tight sm:text-6xl md:text-5xl lg:text-6xl">
            <span className="block">Keep papers safe.</span>{' '}
            <span className="block text-balance">Share them for a while.</span>
          </h1>
          <p className="mt-6 max-w-[34em] text-lg text-white/85 sm:text-xl">
            Sandook is a trunk for your marksheets, bills and agreements. Send one as a link, and the link closes by
            itself.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <DemoButton />
            <span className="text-white/85">No account needed</span>
          </div>
        </div>
        {/* The rent agreement is missing here: it is the boat. The trunk stands in the shallow water. */}
        <Trunk
          papers={['OTHER', 'MARKSHEET', 'BILL', 'INSURANCE']}
          className="mx-auto mb-42 w-full max-w-60 md:mb-6 md:max-w-none"
        />
      </div>
      <SailingBoat {...sailing} />
      <Waves />
    </header>
  );
}

/** Real screenshots of Home: wide or narrow, light or dark, whichever the visitor would see. */
function HomePicture() {
  const image = 'mt-10 w-full rounded-card border border-line sm:mt-12';
  return (
    <>
      <picture className="dark:hidden">
        <source media="(max-width: 640px)" srcSet={homePhoneLight} width="780" height="1500" />
        <img src={homeLight} width="2200" height="1400" loading="lazy" alt="Home with two open links, recent papers and recent activity" className={image} />
      </picture>
      <picture className="hidden dark:block">
        <source media="(max-width: 640px)" srcSet={homePhoneDark} width="780" height="1500" />
        <img src={homeDark} width="2200" height="1400" loading="lazy" alt="Home with two open links, recent papers and recent activity" className={image} />
      </picture>
    </>
  );
}
