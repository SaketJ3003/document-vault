import type { ComponentProps } from 'react';

const LOOKS = {
  main: 'px-4 bg-btn text-btn-ink hover:bg-btn/88 active:bg-btn/78',
  second: 'px-3.5 border-[1.5px] border-current hover:bg-ink/10 active:bg-ink/20',
  /** Underlined words, for the least important action. */
  text: 'px-1.5 underline underline-offset-4 hover:bg-ink/10 active:bg-ink/20',
  danger: 'px-3.5 border-[1.5px] border-current text-danger hover:bg-danger/10 active:bg-danger/20',
  dangerText: 'px-1.5 text-danger underline underline-offset-4 hover:bg-danger/10 active:bg-danger/20',
};

export type Look = keyof typeof LOOKS;

/** The look of a button, also for links that should look like one. Taller on phones, for fingers. */
export function buttonClass(look: Look = 'main'): string {
  return `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[10px] text-[15px] font-semibold whitespace-nowrap transition-colors duration-150 sm:min-h-9 sm:text-sm disabled:cursor-default disabled:opacity-70 ${LOOKS[look]}`;
}

/** loading holds the words to show while it works. It also blocks a second click. */
type Props = ComponentProps<'button'> & { look?: Look; loading?: string | false };

export function Button({ look, loading, className = '', disabled, children, ...props }: Props) {
  return (
    <button
      type="button"
      disabled={disabled || Boolean(loading)}
      aria-busy={loading ? true : undefined}
      className={`${buttonClass(look)} ${className}`}
      {...props}
    >
      {loading || children}
    </button>
  );
}
