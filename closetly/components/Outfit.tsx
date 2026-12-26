import type { Item } from "@/lib/supabase";
export default function Outfit({ items }: { items: Item[] }) {
  return <div className="grid grid-cols-2 gap-2 rounded-3xl bg-white p-3">
    {items.map(i => <figure key={i.id}><img src={i.url} alt={i.name} draggable={false} className="aspect-square w-full object-contain" /><figcaption className="text-center text-sm">{i.name}</figcaption></figure>)}
  </div>;
}
