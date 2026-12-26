"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Home, Shirt, Sparkles, Heart } from "lucide-react";
import { db } from "@/lib/supabase";
const nav = [["/", "Home", Home], ["/wardrobe", "Wardrobe", Shirt], ["/discover", "Discover", Sparkles], ["/saved", "Saved", Heart]] as const;
export default function Shell({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<boolean | null>(null);
  const [email, setEmail] = useState(""), [msg, setMsg] = useState("");
  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((_, s) => setUser(!!s));
    return () => data.subscription.unsubscribe();
  }, []);
  if (user === null) return <p className="p-8">Loading…</p>;
  if (!user) return (
    <form className="mx-auto max-w-sm p-8 space-y-3" onSubmit={async e => {
      e.preventDefault();
      const { error } = await db.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin } });
      setMsg(error ? error.message : "Check your email for the sign-in link.");
    }}>
      <h1>Closetly</h1>
      <input className="field" type="email" required placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <button className="btn w-full">Email me a sign-in link</button>
      <p>{msg}</p>
    </form>);
  return (<>
    <main className="mx-auto max-w-4xl p-5 pb-28 md:pl-40">{children}</main>
    <nav className="fixed bottom-0 inset-x-0 flex justify-around bg-white border-t border-ink/10 p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] md:top-0 md:right-auto md:w-32 md:flex-col md:justify-start md:gap-8 md:border-r">
      {nav.map(([href, label, Icon]) => <Link key={href} href={href} className="flex flex-col items-center text-xs"><Icon size={22} />{label}</Link>)}
      <button className="text-xs" onClick={() => db.auth.signOut()}>Sign out</button>
    </nav>
  </>);
}
