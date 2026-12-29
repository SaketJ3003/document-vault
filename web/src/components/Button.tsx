import type { ComponentProps } from 'react';
import { Icon, type IconName } from './ui/Icon';

const LOOKS = {
  /** Coral. Only one per screen. */
  main: 'px-7 bg-coral text-coral-ink hover:bg-[#ff8166] active:bg-[#f2593a]',
  quiet: 'px-7 border-2 border-line bg-panel hover:border-teal active:bg-wash',
  /** Without a shape. Give it -mx-3 to line its words up with the text around it. */
  text: 'px-3 text-teal underline-offset-4 hover:underline active:bg-wash',
};

type Look = keyof typeof LOOKS;

/** The look of a button, also for links that should look like one. */
export function buttonClass(look: Look = 'main'): string {
  return `inline-flex min-h-13 cursor-pointer items-center justify-center gap-2.5 rounded-full font-semibold transition duration-150 active:scale-[0.98] disabled:cursor-default disabled:not-aria-busy:opacity-50 disabled:active:scale-100 ${LOOKS[look]}`;
}

type Props = ComponentProps<'button'> & { look?: Look; icon?: IconName; loading?: boolean };

export function Button({ look, icon, loading, className = '', disabled, children, ...props }: Props) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${buttonClass(look)} ${className}`}
      {...props}
    >
      {loading ? (
        <span aria-hidden="true" className="size-5 animate-spin rounded-full border-3 border-current border-r-transparent" />
      ) : (
        icon && <Icon name={icon} className="size-5.5" />
      )}
      {children}
    </button>
  );
}
