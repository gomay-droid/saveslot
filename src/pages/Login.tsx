import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getSteamAuthUrl, getSteamBackendMessage } from '../api/client';
import './Auth.css';

const STEAM_ERROR_KEY = 'gamevault_steam_login_error';

interface LoginProps {
  loading?: boolean;
}

export function Login({ loading = false }: LoginProps) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [steamError, setSteamError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const msg = sessionStorage.getItem(STEAM_ERROR_KEY);
    if (msg) {
      setSteamError(msg);
      sessionStorage.removeItem(STEAM_ERROR_KEY);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const { error: err } = await login(email, password);
    setSubmitting(false);
    if (err) setError(err);
  };

  const handleEntrarComSteam = () => {
    const url = getSteamAuthUrl();
    if (url) {
      window.location.href = url;
    }
  };

  const steamUnavailable = !!getSteamBackendMessage();

  return (
    <section className="auth">
      {loading && (
        <div className="auth__loading-overlay">
          <div className="loading-spinner" />
          <span>Verificando sessão...</span>
        </div>
      )}
      <div className="auth__card">
        <h1 className="auth__title">Entrar</h1>
        <p className="auth__subtitle">Acesse sua conta SaveSlot</p>

        <form className="auth__form" onSubmit={handleSubmit}>
          <label className="auth__label">
            Email
            <input
              type="email"
              className="auth__input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
              autoComplete="email"
            />
          </label>
          <label className="auth__label">
            Senha
            <input
              type="password"
              className="auth__input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              autoComplete="current-password"
            />
          </label>
          {error && <p className="auth__error">{error}</p>}
          <button type="submit" className="auth__btn" disabled={submitting}>
            {submitting ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="auth__link">
          Não tem conta? <Link to="/cadastro">Criar conta</Link>
        </p>

        <div className="auth__divider">ou</div>
        {steamError && (
          <p className="auth__error auth__error--steam">{steamError}</p>
        )}
        {steamUnavailable && (
          <p className="auth__steam-hint">{getSteamBackendMessage()}</p>
        )}
        <button
          type="button"
          className="auth__btn auth__btn--steam"
          onClick={handleEntrarComSteam}
          disabled={steamUnavailable}
        >
          Entrar com Steam
        </button>
      </div>
    </section>
  );
}
