import { Boat } from './art/Boat';
import { Trunk } from './art/Trunk';
import { Button } from './Button';

type Props = {
  title: string;
  text?: string;
  /** The trunk stands for the app itself, the boat for something that got lost on the way. */
  picture?: 'trunk' | 'boat';
  action?: { label: string; onClick: () => void };
};

/** A full-page message for loading, errors and missing pages. */
export function Message({ title, text, picture = 'trunk', action }: Props) {
  return (
    <main className="grid min-h-[80dvh] place-content-center justify-items-center px-5 py-12 text-center">
      {picture === 'trunk' ? <Trunk className="w-52" /> : <LostBoat />}
      <h1 role="status" className="mt-7 text-4xl font-light tracking-tight text-balance">
        {title}
      </h1>
      {text && <p className="mt-3 max-w-[40ch] text-balance text-soft">{text}</p>}
      {action && (
        <Button className="mt-7" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </main>
  );
}

function LostBoat() {
  return (
    <div data-category="RENT" aria-hidden="true" className="relative w-72 overflow-hidden pt-2">
      <div className="mx-auto w-36 origin-bottom animate-[rock_2.4s_ease-in-out_2]">
        <Boat folded="category" className="w-full" />
      </div>
      <svg viewBox="0 0 288 40" className="relative -mt-5 w-full">
        <path className="fill-water" d="M0 14Q24 0 48 12T96 12T144 12T192 12T240 12T288 12V26Q264 38 240 28T192 28T144 28T96 28T48 28T0 28z" />
      </svg>
    </div>
  );
}
