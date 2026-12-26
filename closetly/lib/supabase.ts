import { createClient } from "@supabase/supabase-js";
export const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "http://localhost:54321",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "missing");
export type Item = { id: string; name: string; category: string; color: string; season: string; style: string; image_url: string; url?: string };
export async function getItems(): Promise<Item[]> {
  const { data, error } = await db.from("wardrobe_items").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  if (!data.length) return [];
  const signed = await db.storage.from("wardrobe").createSignedUrls(data.map(i => i.image_url), 3600);
  return data.map((i, n) => ({ ...i, url: signed.data?.[n]?.signedUrl }));
}
