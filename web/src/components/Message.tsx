import { Button } from './Button';

type Props = {
  title: string;
  text?: string;
  action?: { label: string; onClick: () => void };
};

/** A full-page message for loading, errors and missing pages. */
export function Message({ title, text, action }: Props) {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-4 px-5 text-center">
      <h1 role="status" className="text-3xl font-light tracking-tight">
        {title}
      </h1>
      {text && <p className="text-soft">{text}</p>}
      {action && <Button onClick={action.onClick}>{action.label}</Button>}
    </main>
  );
}
