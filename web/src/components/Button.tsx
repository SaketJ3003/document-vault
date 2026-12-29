import type { ComponentProps } from 'react';

const LOOKS = {
  main: 'bg-coral text-coral-ink hover:brightness-105',
  quiet: 'border border-line bg-panel hover:bg-wash',
};

type Props = ComponentProps<'button'> & { look?: keyof typeof LOOKS };

export function Button({ look = 'main', className = '', ...props }: Props) {
  return (
    <button
      type="button"
      className={`min-h-12 cursor-pointer rounded-full px-6 font-semibold transition disabled:cursor-default disabled:opacity-60 ${LOOKS[look]} ${className}`}
      {...props}
    />
  );
}
