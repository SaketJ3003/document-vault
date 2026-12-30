import { Navigate, useSearchParams } from 'react-router';
import { LegalLinks } from '../components/LegalLinks';
import { Logo } from '../components/Logo';
import { ErrorText } from '../components/ui/ErrorText';
import { Welcome } from '../components/Welcome';
import { useMe } from '../lib/useMe';

export function LoginPage() {
  const me = useMe();
  const [params] = useSearchParams();

  if (me.data) {
    return <Navigate to="/home" replace />;
  }

  return (
    <div className="page-width flex min-h-dvh flex-col pt-4 pb-5">
      <Logo />
      <main className="grid flex-1 items-center">
        <Welcome>
          {params.get('error') && (
            <ErrorText className="mt-5">Google sign-in did not finish. Please try again.</ErrorText>
          )}
        </Welcome>
      </main>
      <LegalLinks />
    </div>
  );
}
