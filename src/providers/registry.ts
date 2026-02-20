import type { ProviderId, ConnectionStatus } from '../types/provider';

/**
 * Registro de provedores - arquitetura escalável para adicionar novos provedores.
 * Credenciais e configuração virão de variáveis de ambiente em produção.
 */
export interface ProviderDefinition {
  id: ProviderId;
  name: string;
  icon: string;
  credentialsConfigured: boolean;
}

export const PROVIDERS: Record<ProviderId, ProviderDefinition> = {
  steam: {
    id: 'steam',
    name: 'Steam',
    icon: '🎮',
    credentialsConfigured: true,
  },
  playstation: {
    id: 'playstation',
    name: 'PlayStation',
    icon: '🕹️',
    credentialsConfigured: false,
  },
};

export function getProviderStatus(
  providerId: ProviderId,
  steamConnected: boolean
): ConnectionStatus {
  if (providerId === 'steam') {
    return steamConnected ? 'connected' : 'disconnected';
  }
  if (providerId === 'playstation') {
    return 'coming_soon';
  }
  return 'disconnected';
}
