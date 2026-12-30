import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Trim accidental whitespace or surrounding quotes from .env.local
const supabaseUrl = rawUrl?.trim().replace(/^['"]|['"]$/g, '');
const supabaseAnonKey = rawKey?.trim().replace(/^['"]|['"]$/g, '');

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

const timeoutFetch: typeof fetch = (input, init) => {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);

  // Merge headers from Request (when input is a Request) and init.headers
  const headers = new Headers(input instanceof Request ? input.headers : undefined);
  if (init?.headers) {
    new Headers(init.headers).forEach((value, key) => {
      headers.set(key, value);
    });
  }

  // Ensure Supabase's API gateway always receives the apikey header
  if (supabaseAnonKey && !headers.has('apikey')) {
    headers.set('apikey', supabaseAnonKey);
  }

  return fetch(input, {
    ...init,
    headers,
    signal: init?.signal ?? controller.signal,
  }).finally(() => window.clearTimeout(timer));
};

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      global: {
        headers: { apikey: supabaseAnonKey! },
        fetch: timeoutFetch,
      },
    })
  : null;