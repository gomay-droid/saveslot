import { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ConnectionProvider } from './context/ConnectionContext';
import { GamesProvider } from './context/GamesContext';
import { SplashScreen } from './components/SplashScreen';
import { Nav } from './components/Nav';
import { Home } from './pages/Home';
import { Profile } from './pages/Profile';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import './App.css';

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="app app--loading">
        <div className="loading-spinner" />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return (
    <ConnectionProvider userId={user.id}>
      <GamesProvider userId={user.id}>
        {children}
      </GamesProvider>
    </ConnectionProvider>
  );
}

function AuthScreen() {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  if (!loading && user) {
    return <Navigate to="/" replace />;
  }
  if (pathname === '/cadastro') {
    return <Signup loading={loading} />;
  }
  return <Login loading={loading} />;
}

type Page = 'home' | 'profile';

function MainApp() {
  const [page, setPage] = useState<Page>('home');
  return (
    <div className="app">
      <main className="content">
        {page === 'home' && <Home />}
        {page === 'profile' && <Profile />}
      </main>
      <Nav current={page} onNavigate={setPage} />
    </div>
  );
}

function AppContent() {
  const [showSplash, setShowSplash] = useState(() =>
    sessionStorage.getItem('gamevault_splash_seen') !== '1'
  );

  useEffect(() => {
    if (!showSplash) return;
    const t = setTimeout(() => {
      setShowSplash(false);
      sessionStorage.setItem('gamevault_splash_seen', '1');
    }, 1500);
    return () => clearTimeout(t);
  }, [showSplash]);

  return (
    <>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<AuthScreen />} />
          <Route path="/cadastro" element={<AuthScreen />} />
          <Route
            path="/"
            element={
              <ProtectedLayout>
                <MainApp />
              </ProtectedLayout>
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </HashRouter>
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
