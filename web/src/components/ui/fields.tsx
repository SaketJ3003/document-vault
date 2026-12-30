import { useId, type ComponentProps } from 'react';
import { ErrorText } from './ErrorText';
import { Icon } from './Icon';

/** 16px on phones, because iPhones zoom into smaller fields. */
export const fieldClass =
  'min-h-11 w-full min-w-0 rounded-[10px] border-[1.5px] border-ink bg-field px-3.5 text-base text-ink placeholder:text-ink/70 sm:min-h-10 sm:text-[15px]';

type TextFieldProps = ComponentProps<'input'> & { label: string; hint?: string; error?: string };

export function TextField({ label, hint, error, ...props }: TextFieldProps) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-help` : undefined}
        className={fieldClass}
        {...props}
      />
      {error ? <ErrorText id={`${id}-help`}>{error}</ErrorText> : hint && <p id={`${id}-help`}>{hint}</p>}
    </div>
  );
}

type SwitchProps = { label: string; hint?: string; checked: boolean; onChange: (checked: boolean) => void };

export function Switch({ label, hint, checked, onChange }: SwitchProps) {
  return (
    <label className="relative flex min-h-11 cursor-pointer items-center justify-between gap-5">
      <span>
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-sm">{hint}</span>}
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
        className="relative h-7 w-12 shrink-0 rounded-full border-2 border-ink transition-colors duration-150 peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 after:absolute after:top-1 after:left-1 after:size-4 after:rounded-full after:bg-ink after:transition after:duration-150 peer-checked:after:translate-x-5 peer-checked:after:bg-front"
      />
    </label>
  );
}

type StepperProps = { label: string; value: number; min: number; max: number; onChange: (value: number) => void };

/** A number with a minus and a plus button. It can also be typed. While the field is empty, the value is 0. */
export function Stepper({ label, value, min, max, onChange }: StepperProps) {
  const id = useId();
  const button =
    'grid size-11 cursor-pointer place-items-center rounded-[10px] bg-chip transition-colors duration-150 hover:bg-chip/70 disabled:cursor-default disabled:opacity-50 sm:size-9';
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <div className="flex items-center gap-1">
        <button type="button" aria-label="One less" disabled={value <= min} onClick={() => onChange(value - 1)} className={button}>
          <Icon name="minus" className="size-4" />
        </button>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={value || ''}
          onChange={(event) => onChange(Math.min(max, Number(event.target.value.replace(/\D/g, ''))))}
          onBlur={() => onChange(Math.max(min, value))}
          className="h-9 w-12 rounded-[10px] bg-transparent text-center text-lg font-bold tabular-nums hover:bg-ink/10"
        />
        <button type="button" aria-label="One more" disabled={value >= max} onClick={() => onChange(value + 1)} className={button}>
          <Icon name="plus" className="size-4" />
        </button>
      </div>
    </div>
  );
}

type ChoicesProps<T extends string | number> = {
  legend: string;
  hideLegend?: boolean;
  /** All choices get the same width, for a short row. */
  equal?: boolean;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** Pick one of a few. These are real radio buttons, so the arrow keys work. */
export function Choices<T extends string | number>({ legend, hideLegend, equal, options, value, onChange }: ChoicesProps<T>) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className={hideLegend ? 'sr-only' : 'mb-1.5 font-semibold'}>{legend}</legend>
      <div className={equal ? 'grid grid-cols-4 gap-1.5' : 'flex flex-wrap gap-1.5'}>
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
              className={`flex min-h-11 items-center justify-center rounded-[10px] bg-chip text-sm font-semibold whitespace-nowrap transition-colors duration-150 peer-not-checked:hover:bg-chip/70 peer-checked:bg-btn peer-checked:text-btn-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 sm:min-h-9 ${equal ? 'px-1' : 'px-3'}`}
            >
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
