import './Nav.css';

type Page = 'home' | 'profile';

interface NavProps {
  current: Page;
  onNavigate: (page: Page) => void;
}

export function Nav({ current, onNavigate }: NavProps) {
  return (
    <nav className="nav">
      <button
        className={`nav__link ${current === 'home' ? 'nav__link--active' : ''}`}
        onClick={() => onNavigate('home')}
      >
        <span className="nav__icon" aria-hidden>🏠</span>
        Home
      </button>
      <button
        className={`nav__link ${current === 'profile' ? 'nav__link--active' : ''}`}
        onClick={() => onNavigate('profile')}
      >
        <span className="nav__icon" aria-hidden>👤</span>
        Meu Perfil
      </button>
    </nav>
  );
}
