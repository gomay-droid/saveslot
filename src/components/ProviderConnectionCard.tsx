import type { ProviderId, ConnectionStatus } from '../types/provider';
import './ProviderConnectionCard.css';

interface ProviderConnectionCardProps {
  providerId: ProviderId;
  name: string;
  icon: string;
  status: ConnectionStatus;
  credentialsConfigured: boolean;
  onConnect?: () => void;
  onDisconnect?: () => void;
  /** Desabilita o botão Conectar (ex.: Steam sem backend em produção) */
  connectDisabled?: boolean;
}

export function ProviderConnectionCard({
  providerId,
  name,
  icon,
  status,
  credentialsConfigured,
  onConnect,
  onDisconnect,
  connectDisabled = false,
}: ProviderConnectionCardProps) {
  const isConnected = status === 'connected';
  const isComingSoon = status === 'coming_soon';
  const isButtonDisabled = connectDisabled || isComingSoon || (providerId === 'playstation' && !credentialsConfigured);

  const getStatusLabel = () => {
    if (isConnected) return 'Conectado';
    if (isComingSoon) return 'Em breve';
    return 'Não conectado';
  };

  const getStatusClass = () => {
    if (isConnected) return 'provider-card__status--connected';
    if (isComingSoon) return 'provider-card__status--soon';
    return 'provider-card__status--disconnected';
  };

  return (
    <article className="provider-card">
      <div className="provider-card__header">
        <span className="provider-card__icon" aria-hidden>
          {icon}
        </span>
        <div className="provider-card__info">
          <h4 className="provider-card__name">{name}</h4>
          <span className={`provider-card__status ${getStatusClass()}`}>
            {getStatusLabel()}
          </span>
        </div>
      </div>
      <div className="provider-card__actions">
        {isConnected ? (
          <button
            type="button"
            className="provider-card__btn provider-card__btn--disconnect"
            onClick={onDisconnect}
          >
            Desconectar
          </button>
        ) : (
          <button
            type="button"
            className="provider-card__btn provider-card__btn--connect"
            onClick={onConnect}
            disabled={isButtonDisabled}
          >
            Conectar
          </button>
        )}
      </div>
    </article>
  );
}
