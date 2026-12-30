import { Link } from 'react-router';

const link =
  'inline-flex min-h-11 items-center text-soft underline underline-offset-4 transition duration-150 hover:text-ink';

export function LegalLinks({ className = '' }: { className?: string }) {
  return (
    <nav aria-label="Legal" className={`flex flex-wrap gap-x-6 ${className}`}>
      <Link to="/privacy" className={link}>
        Privacy policy
      </Link>
      <Link to="/terms" className={link}>
        Terms of service
      </Link>
    </nav>
  );
}
