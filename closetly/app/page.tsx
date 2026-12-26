"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getItems, Item } from "@/lib/supabase";
import { categories, generate } from "@/lib/outfits";
import Outfit from "@/components/Outfit";
export default function Home() {
  const [items, setItems] = useState<Item[]>([]), [today, setToday] = useState<Item[] | null>(null);
  useEffect(() => { getItems().then(x => { setItems(x); setToday(generate(x)); }); }, []);
  return <div className="space-y-6">
    <h1>Hello, what are you wearing today?</h1>
    <Link href="/discover" className="btn inline-block">Create my outfit</Link>
    {today ? <Outfit items={today} /> : <p>Add a top and a bottom, or a dress, to get a suggestion.</p>}
    <p>{items.length} items: {categories.map(c => `${items.filter(i => i.category === c).length} ${c}`).join(", ")}</p>
    <h2 className="font-display text-xl">Recently added</h2>
    {items.length > 0 && <Outfit items={items.slice(0, 4)} />}
  </div>;
}
