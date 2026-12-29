insert into public.categories (name, slug)
values
  ('Fantastik', 'fantastik'),
  ('Animasyon', 'animasyon'),
  ('Edebiyat', 'edebiyat'),
  ('Macera', 'macera'),
  ('Romantik', 'romantik'),
  ('Bilim Kurgu', 'bilim-kurgu'),
  ('Polisiye', 'polisiye'),
  ('Gizem', 'gizem'),
  ('Dram', 'dram'),
  ('Tarih', 'tarih'),
  ('Genel', 'genel')
on conflict (slug) do nothing;

insert into public.publishers (name, slug, description)
values
  ('Ay Işığı Yayınları', 'ay-isigi-yayinlari', 'Bağımsız hikâye ve kurgu yayınevi.'),
  ('Ufuk Çizgisi', 'ufuk-cizgisi', 'Macera ve bilim kurgu odaklı yayınevi.')
on conflict (slug) do nothing;

