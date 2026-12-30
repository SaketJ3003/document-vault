import { useQueryClient } from '@tanstack/react-query';
import { cancelLink, type ShareLink } from '../lib/api';
import { ConfirmButton } from './ConfirmButton';

type Props = { link: ShareLink; className?: string; onCancelled?: () => void };

export function CancelLink({ link, className, onCancelled }: Props) {
  const queryClient = useQueryClient();

  return (
    <ConfirmButton
      label="Cancel link"
      look="second"
      className={className}
      question={`Cancel the link to “${link.document.name}”?`}
      text="It stops working immediately and cannot be turned on again. Files that were already downloaded are not affected."
      confirm="Cancel link"
      working="Cancelling…"
      keep="Keep it"
      action={async () => {
        await cancelLink(link.id);
        onCancelled?.();
        await queryClient.invalidateQueries({ queryKey: ['links'] });
      }}
    />
  );
}
