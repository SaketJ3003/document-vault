import { Link } from 'react-router';

export function LegalLinks({ className = '' }: { className?: string }) {
  return (
    <nav aria-label="Legal" className={`flex flex-wrap gap-x-6 ${className}`}>
      <Link to="/privacy" className="py-2.5 underline underline-offset-4">
        Privacy policy
      </Link>
      <Link to="/terms" className="py-2.5 underline underline-offset-4">
        Terms of service
      </Link>
    </nav>
  );
}
