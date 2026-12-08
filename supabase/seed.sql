-- Seed inicial (ejecutar después del schema/migración)
insert into public.categories (name, slug) values
  ('Electrónicos', 'electronicos'),
  ('Documentos', 'documentos'),
  ('Indumentaria', 'indumentaria'),
  ('Útiles', 'utiles'),
  ('Otros', 'otros')
on conflict (slug) do nothing;

insert into public.locations (name, campus) values
  ('Pabellón A', 'Sede Principal'),
  ('Biblioteca', 'Sede Principal'),
  ('Cafetería', 'Sede Principal'),
  ('Laboratorios', 'Sede Principal'),
  ('Sede San Luis', 'San Luis')
on conflict (name) do nothing;
