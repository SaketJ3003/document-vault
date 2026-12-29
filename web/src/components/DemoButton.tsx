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
      {/* It keeps loading until the new page is there. */}
      <Button look={look} loading={starting.isPending || starting.isSuccess} onClick={() => starting.mutate()}>
        {starting.isPending || starting.isSuccess ? 'Packing your trunk…' : 'Try demo'}
      </Button>
      {starting.isError && (
        <p role="alert" className="basis-full">
          The demo did not start. Wait a moment, then try again.
        </p>
      )}
    </>
  );
}
