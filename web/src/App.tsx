import { Route, Routes, useNavigate } from 'react-router';
import { Layout } from './components/Layout';
import { Message } from './components/Message';
import { DocumentPage } from './pages/DocumentPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { SettingsPage } from './pages/SettingsPage';
import { VaultPage } from './pages/VaultPage';

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/vault" element={<VaultPage />} />
        <Route path="/documents/:id" element={<DocumentPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <Message
      title="This page does not exist"
      text="The address may be mistyped."
      action={{ label: 'Go to Home', onClick: () => navigate('/') }}
    />
  );
}
