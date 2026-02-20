import { useState, useEffect } from 'react';
import { ConnectionProvider } from './context/ConnectionContext';
import { GamesProvider } from './context/GamesContext';
import { SplashScreen } from './components/SplashScreen';
import { Nav } from './components/Nav';
import { Home } from './pages/Home';
import { Profile } from './pages/Profile';
import './App.css';

type Page = 'home' | 'profile';

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const seen = sessionStorage.getItem('gamevault_splash_seen');
    if (seen) setShowSplash(false);
  }, []);

  const handleSplashFinish = () => {
    setShowSplash(false);
    sessionStorage.setItem('gamevault_splash_seen', '1');
  };

  return (
    <ConnectionProvider>
      <GamesProvider>
        {showSplash && <SplashScreen onFinish={handleSplashFinish} />}
        <div className="app">
          <main className="content">
            {page === 'home' && <Home />}
            {page === 'profile' && <Profile />}
          </main>
          <Nav current={page} onNavigate={setPage} />
        </div>
      </GamesProvider>
    </ConnectionProvider>
  );
}
