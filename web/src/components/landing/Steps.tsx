import type { ReactNode } from 'react';
import { Boat } from '../art/Boat';
import { Paper } from '../art/Paper';
import { Trunk } from '../art/Trunk';
import { Icon } from '../ui/Icon';

const STEPS = [
  {
    title: 'Put it in the trunk',
    text: 'Add a PDF or a photo of a paper. Only you can open it.',
    picture: <InTheTrunk />,
  },
  {
    title: 'Let a copy sail',
    text: 'Share it as a link. You choose the days and the downloads, and a password if you like.',
    picture: <Sailing />,
  },
  {
    title: 'The tide goes out',
    text: 'When the time or the downloads run out, the link closes by itself. You can also close it early.',
    picture: <TideIsOut />,
  },
];

export function Steps() {
  return (
    <ol className="grid gap-x-8 gap-y-12 md:grid-cols-3">
      {STEPS.map(({ title, text, picture }, index) => (
        <li key={title}>
          <div className="relative h-60 overflow-hidden rounded-card bg-wash">{picture}</div>
          <h3 className="mt-6 text-2xl font-semibold tracking-tight">
            {index + 1}. {title}
          </h3>
          <p className="mt-2 max-w-[34ch] text-soft">{text}</p>
        </li>
      ))}
    </ol>
  );
}

function InTheTrunk() {
  return (
    <>
      <Trunk papers={['MARKSHEET', 'INSURANCE']} className="absolute -bottom-3 left-[8%] w-52" />
      {/* One more paper is on its way in. */}
      <div className="scheme-light absolute top-6 right-[9%] w-22 rotate-[16deg]">
        <Paper category="BILL" className="w-full" />
      </div>
      <svg viewBox="0 0 60 50" aria-hidden="true" className="absolute right-[24%] bottom-[62px] w-13 text-teal">
        <path fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" d="M54 6q-2 26-40 30M26 24L12 36l16 9" />
      </svg>
    </>
  );
}

function Sailing() {
  return (
    <>
      <Tag className="top-6 left-6">
        <Icon name="clock" className="size-5 text-teal" /> 1 day
      </Tag>
      <Tag className="top-6 right-6">
        <Icon name="download" className="size-5 text-teal" /> 2 downloads
      </Tag>
      <div data-category="BILL" className="absolute inset-x-0 bottom-[66px] mx-auto w-36">
        <Boat folded="category" className="w-full" />
      </div>
      <Water height={92} />
    </>
  );
}

function TideIsOut() {
  return (
    <>
      <Tag className="top-6 left-6">
        <Icon name="lock" className="size-5 text-teal" /> Closed
      </Tag>
      {/* The boat rests on the sand. Only a little water is left. */}
      <svg viewBox="0 0 360 80" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-20 w-full">
        <path className="fill-[light-dark(#ffedb8,#3d3014)]" d="M0 26Q110-6 220 16T360 22V80H0z" />
      </svg>
      <div data-category="BILL" className="absolute inset-x-0 bottom-[50px] mx-auto w-36 rotate-[-9deg]">
        <Boat folded="category" className="w-full" />
      </div>
      <Water height={24} />
    </>
  );
}

function Tag({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className={`absolute flex items-center gap-2 rounded-full bg-panel py-2 pr-4 pl-3 font-semibold ${className}`}>
      {children}
    </span>
  );
}

function Water({ height }: { height: number }) {
  return (
    <svg viewBox="0 0 360 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 bottom-0 w-full" style={{ height }}>
      <path className="fill-water" d="M0 14Q45-4 90 12T180 12T270 12T360 10V100H0z" />
      <path className="fill-deep" d="M0 40Q45 22 90 38T180 38T270 38T360 36V100H0z" />
    </svg>
  );
}
