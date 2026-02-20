export type ProviderId = 'steam' | 'playstation';

export type ConnectionStatus = 'connected' | 'disconnected' | 'coming_soon';

export interface ProviderConfig {
  id: ProviderId;
  name: string;
  icon: string;
  status: ConnectionStatus;
  credentialsConfigured: boolean;
}
