import { useQuery } from '@tanstack/react-query';
import { getMe } from './api';

/** The signed-in user. Pages share one saved answer instead of asking the server again. */
export function useMe() {
  return useQuery({ queryKey: ['me'], queryFn: getMe });
}
