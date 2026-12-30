import { Link } from 'react-router';

export function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="inline-flex min-h-11 items-center text-xl font-extrabold tracking-[-0.02em]">
      Sandook
    </Link>
  );
}
