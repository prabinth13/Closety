create table wardrobe_items(id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 name text not null, category text not null default 'top', subcategory text, color text not null default 'black',
 brand text, season text not null default 'all', style text not null default 'casual',
 image_url text not null, notes text, created_at timestamptz default now());
create table outfits(id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 name text, occasion text, style text, created_at timestamptz default now());
create table outfit_items(id uuid primary key default gen_random_uuid(),
 outfit_id uuid not null references outfits on delete cascade,
 wardrobe_item_id uuid not null references wardrobe_items on delete cascade);
alter table wardrobe_items enable row level security;
alter table outfits enable row level security;
alter table outfit_items enable row level security;
create policy own on wardrobe_items using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own on outfits using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own on outfit_items using (exists(select 1 from outfits o where o.id = outfit_id and o.user_id = auth.uid()))
 with check (exists(select 1 from outfits o where o.id = outfit_id and o.user_id = auth.uid())
 and exists(select 1 from wardrobe_items w where w.id = wardrobe_item_id and w.user_id = auth.uid()));
create function save_outfit(item_ids uuid[], outfit_style text) returns void language plpgsql as $$
declare oid uuid; begin
 insert into outfits(style) values (outfit_style) returning id into oid;
 insert into outfit_items(outfit_id, wardrobe_item_id) select oid, unnest(item_ids);
end $$;
insert into storage.buckets(id, name, public) values ('wardrobe','wardrobe',false);
create policy "own photos" on storage.objects for all to authenticated
 using (bucket_id='wardrobe' and (storage.foldername(name))[1]=auth.uid()::text)
 with check (bucket_id='wardrobe' and (storage.foldername(name))[1]=auth.uid()::text);
