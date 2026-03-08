import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface SignupProps {
  loading?: boolean;
}

export function Signup({ loading = false }: SignupProps) {
  const { signup } = useAuth();
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!EMAIL_REGEX.test(email)) {
      setError('Digite um email válido.');
      return;
    }
    if (password.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    setSubmitting(true);
    const { error: err } = await signup(nickname.trim() || 'Gamer', email, password);
    setSubmitting(false);
    if (err) setError(err);
  };

  return (
    <section className="auth">
      {loading && (
        <div className="auth__loading-overlay">
          <div className="loading-spinner" />
          <span>Verificando sessão...</span>
        </div>
      )}
      <div className="auth__card">
        <h1 className="auth__title">Criar conta</h1>
        <p className="auth__subtitle">Cadastre-se no SaveSlot</p>

        <form className="auth__form" onSubmit={handleSubmit}>
          <label className="auth__label">
            Nickname
            <input
              type="text"
              className="auth__input"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Seu apelido"
              autoComplete="username"
            />
          </label>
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
              placeholder="Mínimo 6 caracteres"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </label>
          <label className="auth__label">
            Confirmar senha
            <input
              type="password"
              className="auth__input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repita a senha"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </label>
          {error && <p className="auth__error">{error}</p>}
          <button type="submit" className="auth__btn" disabled={submitting}>
            {submitting ? 'Criando...' : 'Criar conta'}
          </button>
        </form>

        <p className="auth__link">
          Já tem conta? <Link to="/login">Entrar</Link>
        </p>
      </div>
    </section>
  );
}
