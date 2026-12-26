# Closetly

1. Create a Supabase project and run `supabase/schema.sql` in the SQL editor (this also creates the private bucket).
2. Copy `.env.example` to `.env.local` and add your project URL and anon key.
3. `npm install && npm run dev`
4. Deploy: push to GitHub, import into Vercel, add the same two variables.
5. In Supabase > Authentication > URL Configuration, set the Site URL to your Vercel address and add http://localhost:3000 as a redirect URL.

Not built yet: outfit builder, style profile, calendar, collections, AI tagging, background removal, cropping, shadcn/ui.
