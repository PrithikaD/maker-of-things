import { createClient } from "@supabase/supabase-js";

type SupabaseEnv = {
  url: string;
  key: string;
};

let supabaseEnvCache: SupabaseEnv | null | undefined;
let supabaseClientCache: ReturnType<typeof createClient> | null | undefined;

function readSupabaseEnv(): SupabaseEnv | null {
  if (supabaseEnvCache !== undefined) {
    return supabaseEnvCache;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  supabaseEnvCache = url && key ? { url, key } : null;
  return supabaseEnvCache;
}

export function getSupabaseEnvError(): string | null {
  if (readSupabaseEnv()) {
    return null;
  }

  return [
    "Missing Supabase environment variables.",
    "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to load the directory.",
  ].join(" ");
}

export function getSupabase() {
  if (supabaseClientCache !== undefined) {
    return supabaseClientCache;
  }

  const env = readSupabaseEnv();
  supabaseClientCache = env ? createClient(env.url, env.key) : null;
  return supabaseClientCache;
}
