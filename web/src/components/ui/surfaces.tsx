import type { ComponentProps, ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

export function Card({ className = '', ...props }: ComponentProps<'div'>) {
  return <div className={`rounded-card border border-line bg-panel p-6 sm:p-7 ${className}`} {...props} />;
}

const NOTICE_ICONS = { error: 'alert', success: 'check', info: 'clock' } satisfies Record<string, IconName>;

type NoticeProps = { kind: keyof typeof NOTICE_ICONS; title: string; children?: ReactNode; action?: ReactNode };

/** Says what happened and what to do next. Never pass it a technical message. */
export function Notice({ kind, title, children, action }: NoticeProps) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-card bg-wash p-5">
      <span className="grid size-11 place-items-center rounded-full bg-panel text-teal">
        <Icon name={NOTICE_ICONS[kind]} />
      </span>
      <div className="min-w-48 flex-1">
        <p className="font-semibold">{title}</p>
        {children && <p className="text-soft">{children}</p>}
      </div>
      {action}
    </div>
  );
}

/** A quiet shape that holds the place of something that is still loading. */
export function Skeleton({ className }: { className: string }) {
  return <div aria-hidden="true" className={`animate-[breathe_1.6s_ease-in-out_infinite] bg-wash ${className}`} />;
}
