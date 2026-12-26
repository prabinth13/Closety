"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { db, getItems, Item } from "@/lib/supabase";
import { generate, styles } from "@/lib/outfits";
import Outfit from "@/components/Outfit";
export default function Discover() {
  const [items, setItems] = useState<Item[]>([]), [style, setStyle] = useState(""), [msg, setMsg] = useState("");
  const [history, setHistory] = useState<(Item[] | null)[]>([]);
  const current = history[history.length - 1];
  const next = (s = style, x = items) => setHistory(h => [...h, generate(x, s)]);
  useEffect(() => { getItems().then(x => { setItems(x); next("", x); }); }, []);
  async function save() {
    if (!current) return;
    const { error } = await db.rpc("save_outfit", { item_ids: current.map(i => i.id), outfit_style: style });
    setMsg(error ? error.message : "Saved"); if (!error) next();
  }
  return <div className="mx-auto max-w-sm space-y-4 overflow-x-clip">
    <h1>Discover</h1>
    <select className="field" value={style} onChange={e => { setStyle(e.target.value); next(e.target.value); }}><option value="">Any style</option>{styles.map(s => <option key={s}>{s}</option>)}</select>
    {current ? <motion.div key={history.length} drag="x" dragSnapToOrigin whileDrag={{ rotate: 4 }} onDragEnd={(_, i) => { if (i.offset.x > 100) save(); else if (i.offset.x < -100) next(); }}><Outfit items={current} /></motion.div>
      : <p>Not enough matching pieces yet. Add more items or change the style.</p>}
    <div className="flex justify-between">
      <button className="btn" disabled={history.length < 2} onClick={() => setHistory(h => h.slice(0, -1))}>Undo</button>
      <button className="btn" onClick={() => next()}>Skip</button>
      <button className="btn" disabled={!current} onClick={save}>Save</button>
    </div>
    <p aria-live="polite">{msg}</p>
  </div>;
}
