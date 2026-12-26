"use client";
import { useEffect, useState } from "react";
import { db, getItems, Item } from "@/lib/supabase";
import Outfit from "@/components/Outfit";
export default function Saved() {
  const [list, setList] = useState<{ id: string; items: Item[] }[]>([]);
  async function load() {
    const items = await getItems();
    const { data } = await db.from("outfits").select("id, outfit_items(wardrobe_item_id)").order("created_at", { ascending: false });
    setList((data ?? []).map(o => ({ id: o.id, items: items.filter(i => o.outfit_items.some(x => x.wardrobe_item_id === i.id)) })));
  }
  useEffect(() => { load(); }, []);
  return <div className="space-y-5"><h1>Saved looks</h1>
    {!list.length && <p>Swipe right in Discover to keep a look here.</p>}
    {list.map(o => <div key={o.id}><Outfit items={o.items} /><button className="underline mt-2" onClick={async () => { await db.from("outfits").delete().eq("id", o.id); load(); }}>Remove</button></div>)}
  </div>;
}
