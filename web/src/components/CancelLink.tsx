import { useQueryClient } from '@tanstack/react-query';
import { cancelLink } from '../lib/api';
import { ConfirmButton } from './ConfirmButton';

export function CancelLink({ linkId }: { linkId: string }) {
  const queryClient = useQueryClient();

  return (
    <ConfirmButton
      label="Cancel link"
      className="min-h-11 cursor-pointer underline underline-offset-4"
      question="Cancel this link?"
      text="It stops working immediately and cannot be turned on again. Files that were already downloaded are not affected."
      confirm="Cancel link"
      keep="Keep it"
      action={async () => {
        await cancelLink(linkId);
        await queryClient.invalidateQueries({ queryKey: ['links'] });
      }}
    />
  );
}
