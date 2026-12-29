import { useMutation } from '@tanstack/react-query';
import { startDemo } from '../lib/api';
import { Button } from './Button';

export function DemoButton({ look }: { look?: 'main' | 'quiet' }) {
  const starting = useMutation({
    mutationFn: startDemo,
    // Load a fresh page, so nothing from an earlier account stays in memory.
    onSuccess: () => window.location.assign('/home'),
  });

  return (
    <>
      <Button look={look} disabled={starting.isPending} onClick={() => starting.mutate()}>
        {starting.isPending ? 'Preparing your demo…' : 'Try demo'}
      </Button>
      {starting.isError && (
        <p role="alert" className="basis-full">
          The demo did not start: {starting.error.message}.
        </p>
      )}
    </>
  );
}
