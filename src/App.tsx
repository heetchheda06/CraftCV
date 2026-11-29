import { useEffect } from 'react';
import { AuthModal } from './components/auth/AuthModal';
import { BuilderPage } from './components/builder/BuilderPage';
import { LandingPage } from './components/landing/LandingPage';
import { useCloudSync } from './hooks/useCloudSync';
import { useResumeStore } from './store/useResumeStore';

export function App() {
  const view = useResumeStore((s) => s.view);
  const darkMode = useResumeStore((s) => s.darkMode);

  const { saveNow } = useCloudSync();

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <>
      {view === 'builder' ? <BuilderPage onSaveNow={saveNow} /> : <LandingPage />}
      <AuthModal />
    </>
  );
}

export default App;
