import { IAE_DATA, type IAEEntry } from './iaeData';

export type { IAEEntry };

// ─── Deterministic RNG ────────────────────────────────────────────────────────

export const seededRandom = (seed: number): number => {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
};

export const hashString = (s: string): number => {
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = (hash << 5) - hash + s.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

// ─── Customer names ───────────────────────────────────────────────────────────

export const CUSTOMER_NAMES = [
  'Acme Corp', 'TechStart Ltd', 'Global Finance', 'Metro Solutions', 'Prime Industries',
  'Vista Enterprises', 'Apex Trading', 'Summit Group', 'Nexus Systems', 'Horizon Partners',
  'Eclipse Holdings', 'Phoenix Enterprises', 'Quantum Systems', 'Stellar Corp', 'Nova Industries',
  'Zenith Group', 'Atlas Partners', 'Meridian Ltd', 'Orion Finance', 'Titan Solutions',
];

export const getCustomerName = (customerId: string): string => {
  const n = parseInt(customerId.replace('client-', '')) - 1;
  return CUSTOMER_NAMES[n % CUSTOMER_NAMES.length];
};

// ─── IAE activities ───────────────────────────────────────────────────────────

export const getCustomerIAE = (customerId: string): IAEEntry[] => {
  const seed = hashString(customerId);
  // Force at least 2 activities for demo purposes by biasing count to 1-2
  const count = Math.floor(seededRandom(seed) * 2) + 1;
  const shuffled = [...IAE_DATA].sort(
    (a, b) => seededRandom(seed + a.code.charCodeAt(0)) - seededRandom(seed + b.code.charCodeAt(0))
  );
  return shuffled.slice(0, count);
};

// Fixed demo activities: Renting (no projects) + Rent to Rent (project-based, always second)
export const getCustomerIAEForDemo = (_customerId: string): IAEEntry[] => [
  { code: '861', description: 'Renting' },
  { code: '862', description: 'Rent to Rent' },
];

// ─── Projects (analytical accounting) ────────────────────────────────────────
// The second activity in a multi-activity client uses project-level accounting.

export interface Project {
  id: string;
  name: string;
  activityCode: string;
  status: 'active' | 'completed' | 'paused';
}

const PROJECT_NAMES = [
  'Edificio Rosales', 'Torre Meridional', 'Residencial Las Palmas',
  'Complejo Norte', 'Villa Solaris', 'Parque Empresarial Sur',
  'Urbanización Belverde', 'Proyecto Madrid Centro',
];

const PROJECT_STATUS_POOL: Project['status'][] = ['active', 'active', 'active', 'completed', 'paused'];

/** True when the given activity code is the second activity — project-based. */
export const isProjectBased = (actCode: string, activities: IAEEntry[]): boolean =>
  activities.length > 1 && activities[1]?.code === actCode;

export const getActivityProjects = (actCode: string, clientId: string): Project[] => {
  const seed = hashString(clientId + actCode + '_proj');
  const count = 3 + Math.floor(seededRandom(seed) * 2); // 3–4 projects
  return Array.from({ length: count }, (_, i) => ({
    id: `proj-${actCode}-${i}`,
    name: PROJECT_NAMES[(seed + i) % PROJECT_NAMES.length],
    activityCode: actCode,
    status: PROJECT_STATUS_POOL[(seed + i) % PROJECT_STATUS_POOL.length],
  }));
};

// ─── Contact info ─────────────────────────────────────────────────────────────

export interface ContactInfo {
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
}

const CITIES = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Zaragoza', 'Málaga'];
const STREETS = ['Calle Mayor', 'Paseo de Gracia', 'Gran Vía', 'Calle Alcalá', 'Avenida Diagonal'];

export const generateContactInfo = (clientName: string): ContactInfo => {
  const h = hashString(clientName);
  return {
    phone: `+34 ${600 + (h % 300)} ${100 + ((h >> 4) % 800)}`,
    email: `${clientName.toLowerCase().replace(/\s+/g, '.')}@empresa.es`,
    address: `${STREETS[h % STREETS.length]}, ${(h % 150) + 1}`,
    city: CITIES[h % CITIES.length],
    postalCode: `${28001 + (h % 9999)}`,
  };
};
