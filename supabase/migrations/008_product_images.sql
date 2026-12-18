-- ============================================================================
-- Migração incremental: suporte a múltiplas fotos por produto (images jsonb)
-- ============================================================================

alter table public.products
  add column if not exists images jsonb not null default '[]'::jsonb;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'products_images_is_array'
      and conrelid = 'public.products'::regclass
  ) then
    alter table public.products
      add constraint products_images_is_array
      check (jsonb_typeof(images) = 'array');
  end if;
end $$;

update public.products
set images = jsonb_build_array(image_url)
where jsonb_array_length(images) = 0
  and btrim(image_url) <> '';

notify pgrst, 'reload schema';
