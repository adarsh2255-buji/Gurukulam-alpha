import { isSupabaseConfigured } from "./env";
import { createClient } from "./server";

export type SupabaseHealthStatus = {
  configured: boolean;
  connected: boolean;
  schemaReady: boolean;
  message: string;
};

export async function checkSupabaseConnection(): Promise<SupabaseHealthStatus> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      connected: false,
      schemaReady: false,
      message:
        "Supabase credentials are not set yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local.",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("students")
      .select("id", { count: "exact", head: true });

    if (!error) {
      return {
        configured: true,
        connected: true,
        schemaReady: true,
        message: "Connected to Supabase and exam schema is ready.",
      };
    }

    // Table missing in schema cache means Supabase responded, but schema.sql has not been run yet.
    if (error.code === "PGRST205" || error.code === "42P01") {
      return {
        configured: true,
        connected: true,
        schemaReady: false,
        message:
          "Connected to Supabase, but tables are not created yet. Run supabase/schema.sql in the Supabase SQL Editor.",
      };
    }

    return {
      configured: true,
      connected: false,
      schemaReady: false,
      message: `Supabase error (${error.code ?? "unknown"}): ${error.message}`,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to connect to Supabase.";
    return {
      configured: true,
      connected: false,
      schemaReady: false,
      message,
    };
  }
}
