import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Erro: Supabase URL ou Anon Key não encontradas no arquivo .env",
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
