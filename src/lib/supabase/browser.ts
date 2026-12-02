import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { hasSupabasePublicConfig } from "@/lib/supabase/config";

/**
 * Cliente de Supabase para el NAVEGADOR, con la clave pública (anon).
 *
 * Solo se usa para subir archivos del panel con una URL firmada que generó
 * el servidor (ver adminCreateUpload): la firma es la que autoriza la
 * subida, así que esta clave no da ningún permiso extra.
 */
export function createBrowserClient() {
  if (!hasSupabasePublicConfig()) return null;
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
