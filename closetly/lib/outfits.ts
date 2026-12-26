import type { Item } from "./supabase";
export const categories = ["top", "bottom", "one-piece", "shoes", "accessory"];
export const colors = ["black","white","grey","beige","brown","navy","blue","green","red","pink","purple","yellow","orange"];
export const styles = ["casual","elegant","minimalist","streetwear","office","date night","party","sporty","smart casual"];
export const seasons = ["all","spring","summer","autumn","winter"];
const neutral = new Set(["black","white","grey","beige","brown","navy"]);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
// Higher is better: at most one or two accent colours, one coherent season
function score(o: Item[]) {
  const accents = new Set(o.map(i => i.color).filter(c => !neutral.has(c)));
  const s = new Set(o.map(i => i.season).filter(x => x !== "all"));
  return 10 - Math.max(0, accents.size - 1) * 4 - (s.has("summer") && s.has("winter") ? 8 : 0);
}
export function generate(items: Item[], style = ""): Item[] | null {
  const by = (c: string) => {
    const all = items.filter(i => i.category === c);
    const match = all.filter(i => !style || i.style === style);
    return match.length ? match : all;
  };
  const [t, b, d, s, a] = categories.map(by);
  const options: Item[][] = [];
  for (let n = 0; n < 40; n++) {
    const useDress = d.length && (!t.length || !b.length || Math.random() < 0.3);
    if (!useDress && (!t.length || !b.length)) break;
    const o = useDress ? [pick(d)] : [pick(t), pick(b)];
    if (s.length) o.push(pick(s));
    if (a.length) o.push(pick(a));
    options.push(o);
  }
  const good = options.filter(o => score(o) >= 6);
  return good.length ? pick(good) : null;
}
