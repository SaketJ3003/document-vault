import { Trunk } from './art/Trunk';
import { Button } from './Button';

type Props = {
  title: string;
  text?: string;
  action?: { label: string; onClick: () => void };
};

/** A full-page message for loading, errors and missing pages. */
export function Message({ title, text, action }: Props) {
  return (
    <main className="grid min-h-[80dvh] place-content-center justify-items-center px-5 py-12 text-center">
      <Trunk className="w-52" />
      <h1 role="status" className="mt-7 text-4xl font-light tracking-tight text-balance">
        {title}
      </h1>
      {text && <p className="mt-3 max-w-[40ch] text-soft">{text}</p>}
      {action && (
        <Button className="mt-7" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </main>
  );
}
