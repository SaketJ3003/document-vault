import { Route, Routes, useNavigate } from 'react-router';
import { Layout } from './components/Layout';
import { Message } from './components/Message';
import { DocumentPage } from './pages/DocumentPage';
import { HomePage } from './pages/HomePage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { LinksPage } from './pages/LinksPage';
import { PartsPage } from './pages/PartsPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { SettingsPage } from './pages/SettingsPage';
import { SharePage } from './pages/SharePage';
import { TermsPage } from './pages/TermsPage';
import { VaultPage } from './pages/VaultPage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/s/:token" element={<SharePage />} />
      <Route element={<Layout />}>
        <Route path="/home" element={<HomePage />} />
        <Route path="/vault" element={<VaultPage />} />
        <Route path="/documents/:id" element={<DocumentPage />} />
        <Route path="/links" element={<LinksPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      {/* Every shared part on one page, only while developing. */}
      {import.meta.env.DEV && <Route path="/parts" element={<PartsPage />} />}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <Message
      title="This page does not exist"
      text="The address may be mistyped, or the page has moved."
      picture="boat"
      action={{ label: 'Go to Home', onClick: () => navigate('/home') }}
    />
  );
}
