import { useId, type ComponentProps, type ReactNode } from 'react';
import { Icon } from './Icon';

const control =
  'min-h-13 w-full rounded-full border-2 border-line bg-panel px-6 transition duration-150 placeholder:text-soft hover:border-teal aria-invalid:border-ink';

type TextFieldProps = ComponentProps<'input'> & { label: string; hint?: string; error?: string };

export function TextField({ label, hint, error, className = '', ...props }: TextFieldProps) {
  const id = useId();
  return (
    <div className={`grid gap-2 ${className}`}>
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-help` : undefined}
        className={control}
        {...props}
      />
      {(error || hint) && (
        <p id={`${id}-help`} role={error ? 'alert' : undefined} className={error ? 'flex gap-2 font-medium' : 'text-soft'}>
          {error && <Icon name="alert" />}
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export function Select({ label, className = '', children, ...props }: ComponentProps<'select'> & { label: string }) {
  const id = useId();
  return (
    <div className={`grid gap-2 ${className}`}>
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <div className="relative">
        <select id={id} className={`${control} cursor-pointer appearance-none pr-12`} {...props}>
          {children}
        </select>
        <Icon name="down" className="pointer-events-none absolute inset-y-0 right-[18px] my-auto size-5 text-teal" />
      </div>
    </div>
  );
}

type SwitchProps = { label: string; hint?: string; checked: boolean; onChange: (checked: boolean) => void };

export function Switch({ label, hint, checked, onChange }: SwitchProps) {
  return (
    <label className="relative flex min-h-11 cursor-pointer items-center justify-between gap-6">
      <span>
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-soft">{hint}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-8 w-14 shrink-0 rounded-full bg-soft transition duration-150 peer-checked:bg-teal peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-teal after:absolute after:top-1 after:left-1 after:size-6 after:rounded-full after:bg-panel after:transition after:duration-150 peer-checked:after:translate-x-6"
      />
    </label>
  );
}

type StepperProps = { label: string; value: number; min: number; max: number; onChange: (value: number) => void };

/** A number with a minus and a plus button. It can also be typed. While the field is empty, the value is 0. */
export function Stepper({ label, value, min, max, onChange }: StepperProps) {
  const id = useId();
  const button =
    'grid size-13 cursor-pointer place-items-center rounded-full border-2 border-line text-teal transition duration-150 hover:border-teal active:bg-wash disabled:cursor-default disabled:opacity-40 disabled:hover:border-line';
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <div className="flex items-center gap-1.5">
        <button type="button" aria-label="One less" disabled={value <= min} onClick={() => onChange(value - 1)} className={button}>
          <Icon name="minus" className="size-5" />
        </button>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={value || ''}
          onChange={(event) => onChange(Math.min(max, Number(event.target.value.replace(/\D/g, ''))))}
          onBlur={() => onChange(Math.max(min, value))}
          className="h-13 w-16 rounded-full bg-transparent text-center text-2xl font-semibold tabular-nums hover:bg-wash"
        />
        <button type="button" aria-label="One more" disabled={value >= max} onClick={() => onChange(value + 1)} className={button}>
          <Icon name="plus" className="size-5" />
        </button>
      </div>
    </div>
  );
}

type ChoicesProps<T extends string | number> = {
  legend: string;
  hideLegend?: boolean;
  look: 'tiles' | 'chips';
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
};

/** Pick one of a few: large tiles in a panel, or small rounded chips above a list. */
export function Choices<T extends string | number>({ legend, hideLegend, look, options, value, onChange }: ChoicesProps<T>) {
  const name = useId();
  const tile =
    look === 'tiles'
      ? 'min-h-16 rounded-3xl px-3 text-center text-lg'
      : 'min-h-11 rounded-full px-5 whitespace-nowrap';
  return (
    // Chips scroll sideways on phones, so the group itself must be allowed to be narrow.
    <fieldset className="min-w-0 max-w-full">
      <legend className={hideLegend ? 'sr-only' : 'mb-2.5 font-semibold'}>{legend}</legend>
      <div className={look === 'tiles' ? 'grid grid-cols-2 gap-2.5 sm:grid-cols-4' : '-mx-5 flex gap-2.5 overflow-x-auto px-5 py-1.5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0'}>
        {options.map((option) => (
          <label key={option.value} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span
              className={`flex items-center justify-center gap-2 border-2 border-line bg-panel font-semibold transition duration-150 hover:border-teal active:scale-[0.98] peer-checked:border-teal peer-checked:bg-teal peer-checked:text-panel peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-teal ${tile}`}
            >
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
