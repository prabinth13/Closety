"use client";
import { useEffect, useState } from "react";
import { db, getItems, Item } from "@/lib/supabase";
import { categories, colors, seasons, styles } from "@/lib/outfits";
const fields = [["category", categories], ["color", colors], ["season", seasons], ["style", styles]] as const;
export default function Wardrobe() {
  const [items, setItems] = useState<Item[]>([]), [filter, setFilter] = useState(""), [msg, setMsg] = useState("");
  const load = () => getItems().then(setItems).catch(e => setMsg(e.message));
  useEffect(() => { load(); }, []);
  async function upload(files: File[]) {
    const uid = (await db.auth.getUser()).data.user!.id;
    for (const [n, f] of files.entries()) {
      setMsg(`Uploading ${n + 1} of ${files.length}…`);
      const path = `${uid}/${crypto.randomUUID()}`;
      const up = await db.storage.from("wardrobe").upload(path, f, { contentType: f.type });
      const row = up.error ? up : await db.from("wardrobe_items").insert({ name: f.name.replace(/\.\w+$/, ""), image_url: path });
      if (row.error) return setMsg(row.error.message);
    }
    setMsg("Uploaded. Check each item's category and colour below."); load();
  }
  async function update(id: string, patch: Partial<Item>) {
    const { error } = await db.from("wardrobe_items").update(patch).eq("id", id);
    if (error) setMsg(error.message); else load();
  }
  async function remove(i: Item) {
    if (!confirm(`Delete ${i.name}?`)) return;
    const { error } = await db.from("wardrobe_items").delete().eq("id", i.id);
    if (error) return setMsg(error.message);
    await db.storage.from("wardrobe").remove([i.image_url]); load();
  }
  return <div onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); upload(Array.from(e.dataTransfer.files)); }}>
    <h1>My wardrobe</h1>
    <label className="btn inline-block cursor-pointer">Add photos
      <input type="file" accept="image/*" multiple hidden onChange={e => upload(Array.from(e.target.files!))} /></label>
    <p className="my-3">{msg}</p>
    <select className="field mb-4" value={filter} onChange={e => setFilter(e.target.value)}><option value="">Everything</option>{categories.map(c => <option key={c}>{c}</option>)}</select>
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {items.filter(i => !filter || i.category === filter).map(i => <div key={i.id} className="rounded-2xl bg-white p-3 space-y-2">
        <img src={i.url} alt={i.name} className="aspect-square w-full object-contain" />
        <input className="field" aria-label="Name" defaultValue={i.name} onBlur={e => e.target.value !== i.name && update(i.id, { name: e.target.value })} />
        {fields.map(([k, opts]) => <select key={k} aria-label={k} className="field" value={i[k]} onChange={e => update(i.id, { [k]: e.target.value })}>{opts.map(o => <option key={o}>{o}</option>)}</select>)}
        <button className="underline text-sm" onClick={() => remove(i)}>Delete</button>
      </div>)}
    </div>
  </div>;
}
