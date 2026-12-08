export interface HaConnectionConfig {
  baseUrl: string;
  token: string;
  entityPrefix: string;
  matterEntityPrefix: string;
}

export interface HaEntityState {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
  last_changed: string;
  last_updated: string;
}

const STORAGE_KEY = 'narwal_flow_2_ha_config_v1';

export function loadSavedHaConfig(): HaConnectionConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        baseUrl: '',
        token: '',
        entityPrefix: 'narwal_flow_2',
        matterEntityPrefix: 'narwal_flow_2_matter',
      };
    }
    const parsed = JSON.parse(raw) as Partial<HaConnectionConfig>;
    return {
      baseUrl: parsed.baseUrl ?? '',
      token: parsed.token ?? '',
      entityPrefix: parsed.entityPrefix || 'narwal_flow_2',
      matterEntityPrefix: parsed.matterEntityPrefix || 'narwal_flow_2_matter',
    };
  } catch {
    return {
      baseUrl: '',
      token: '',
      entityPrefix: 'narwal_flow_2',
      matterEntityPrefix: 'narwal_flow_2_matter',
    };
  }
}

export function saveHaConfig(config: HaConnectionConfig): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchHomeAssistantStates(
  config: HaConnectionConfig
): Promise<Record<string, HaEntityState>> {
  const cleanUrl = config.baseUrl.replace(/\/+$/, '');
  const response = await fetch(`${cleanUrl}/api/states`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Home Assistant returned HTTP ${response.status}`);
  }

  const states = (await response.json()) as HaEntityState[];
  const byId: Record<string, HaEntityState> = {};
  for (const item of states) {
    byId[item.entity_id] = item;
  }
  return byId;
}

export async function callHomeAssistantService(
  config: HaConnectionConfig,
  domain: string,
  service: string,
  serviceData: Record<string, unknown>
): Promise<void> {
  const cleanUrl = config.baseUrl.replace(/\/+$/, '');
  const response = await fetch(`${cleanUrl}/api/services/${domain}/${service}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(serviceData),
  });

  if (!response.ok) {
    throw new Error(`Service call ${domain}.${service} failed (${response.status})`);
  }
}
