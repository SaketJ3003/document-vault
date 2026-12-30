import { Link } from 'react-router';

const link = 'inline-flex min-h-11 items-center underline underline-offset-4 hover:decoration-2';

export function LegalLinks({ className = '' }: { className?: string }) {
  return (
    <nav aria-label="Legal" className={`flex flex-wrap gap-x-5 text-sm ${className}`}>
      <Link to="/privacy" className={link}>
        Privacy policy
      </Link>
      <Link to="/terms" className={link}>
        Terms of service
      </Link>
    </nav>
  );
}
