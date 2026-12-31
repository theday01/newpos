import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { DEFAULT_CURRENCY, normalizeCurrency } from '@/lib/currencies';

export interface Settings {
  id: number;
  shop_name: string;
  phone: string | null;
  address: string | null;
  currency: string;
  receipt_footer: string | null;
  tax_number: string | null;
  receipt_title: string;
  logo_url: string | null;
  paper_size: '58mm' | '80mm' | 'A4';
  show_phone: boolean;
  show_address: boolean;
  show_tax_number: boolean;
  show_customer: boolean;
  show_cashier: boolean;
  show_date: boolean;
  show_payment_method: boolean;
  show_footer: boolean;
  show_barcode: boolean;
}

export const DEFAULTS: Settings = {
  id: 1,
  shop_name: 'متجري',
  phone: null,
  address: null,
  currency: DEFAULT_CURRENCY,
  receipt_footer: 'شكرًا لزيارتكم — نتمنى لكم يومًا سعيدًا',
  tax_number: null,
  receipt_title: 'وصل بيع',
  logo_url: null,
  paper_size: '80mm',
  show_phone: true,
  show_address: true,
  show_tax_number: false,
  show_customer: true,
  show_cashier: false,
  show_date: true,
  show_payment_method: true,
  show_footer: true,
  show_barcode: true,
};

const PENDING_KEY = 'pos_pending_onboarding';

function normalize(raw: Partial<Settings>): Settings {
  return {
    ...DEFAULTS,
    ...raw,
    id: 1,
    currency: normalizeCurrency(raw.currency ?? DEFAULTS.currency),
    paper_size:
      raw.paper_size === '58mm' || raw.paper_size === '80mm' || raw.paper_size === 'A4'
        ? raw.paper_size
        : DEFAULTS.paper_size,
  };
}

interface SettingsState {
  settings: Settings;
  reload: () => Promise<void>;
  save: (patch: Partial<Settings>) => Promise<string | null>;
  applyOnboarding: (patch: Partial<Settings>) => Promise<void>;
}

const SettingsContext = createContext<SettingsState>({
  settings: DEFAULTS,
  reload: async () => {},
  save: async () => null,
  applyOnboarding: async () => {},
});

async function writeSettings(patch: Partial<Settings>): Promise<string | null> {
  const payload = {
    ...DEFAULTS,
    ...patch,
    id: 1,
    currency: normalizeCurrency(patch.currency ?? DEFAULTS.currency),
    updated_at: new Date().toISOString(),
  };
  const { error } = await supabase.from('settings').upsert(payload, { onConflict: 'id' });
  return error ? error.message : null;
}

export function stashOnboarding(patch: Partial<Settings>) {
  try {
    const prev = JSON.parse(localStorage.getItem(PENDING_KEY) ?? '{}');
    localStorage.setItem(PENDING_KEY, JSON.stringify({ ...prev, ...patch }));
  } catch {
    // ignore storage errors
  }
}

export function clearOnboarding() {
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch {
    // ignore
  }
}

/** Used by the registration page (outside SettingsProvider). */
export async function saveOnboarding(patch: Partial<Settings>): Promise<void> {
  stashOnboarding(patch);
  const { data } = await supabase.auth.getSession();
  if (!data.session) return;
  const err = await writeSettings(patch);
  if (!err) clearOnboarding();
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);

  const reload = async () => {
    const { data } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle();
    const next = normalize(data ?? {});
    setSettings(next);
    // Apply data collected during registration once the account is active.
    try {
      const raw = localStorage.getItem(PENDING_KEY);
      if (raw) {
        const pending = JSON.parse(raw) as Partial<Settings>;
        const err = await writeSettings({ ...next, ...pending });
        if (!err) {
          localStorage.removeItem(PENDING_KEY);
          setSettings(normalize({ ...next, ...pending }));
        }
      }
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    reload();
  }, []);

  const save = async (patch: Partial<Settings>): Promise<string | null> => {
    const err = await writeSettings({ ...settings, ...patch });
    if (err) return err;
    setSettings((prev) => normalize({ ...prev, ...patch }));
    return null;
  };

  const applyOnboarding = async (patch: Partial<Settings>): Promise<void> => {
    stashOnboarding(patch);
    const err = await writeSettings(patch);
    if (!err) {
      try {
        localStorage.removeItem(PENDING_KEY);
      } catch {
        // ignore
      }
      setSettings((prev) => normalize({ ...prev, ...patch }));
    }
  };

  return <SettingsContext.Provider value={{ settings, reload, save, applyOnboarding }}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
