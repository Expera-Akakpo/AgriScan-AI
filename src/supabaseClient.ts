import { createClient, SupabaseClient } from "@supabase/supabase-js";

let supabaseClient: SupabaseClient | null = null;
let cachedConfig: { supabaseUrl: string; supabaseAnonKey: string } | null = null;

/**
 * Dynamically fetches Supabase configuration from the server and initializes the client
 */
export async function getSupabaseClient(): Promise<SupabaseClient | null> {
  if (supabaseClient) return supabaseClient;

  try {
    const res = await fetch("/api/config");
    if (!res.ok) throw new Error("Failed to load Supabase configuration from endpoint");
    
    const config = await res.json();
    cachedConfig = config;

    if (config.supabaseUrl && config.supabaseAnonKey && !config.supabaseUrl.includes("your-project")) {
      supabaseClient = createClient(config.supabaseUrl, config.supabaseAnonKey);
      console.log("Supabase client initialized successfully with live coordinates.");
    } else {
      console.warn("Supabase keys are placeholders or missing. Operating in offline/local-fallback mode.");
    }
  } catch (err) {
    console.error("Critical: Could not initialize Supabase connection:", err);
  }

  return supabaseClient;
}

export function getCachedConfig() {
  return cachedConfig;
}
