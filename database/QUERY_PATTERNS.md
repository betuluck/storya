# Faz 4 sorgu örüntüleri

## Yayınlanmış hikâyeler

```sql
select s.id, s.title, s.summary, s.updated_at
from public.stories s
where s.status = 'published'
order by s.updated_at desc
limit 50;
```

## Hikâyenin bölümleri ve sayıları

```sql
select c.id, c.title, c.position, count(p.id) as page_count
from public.chapters c
left join public.pages p on p.chapter_id = c.id
where c.story_id = :story_id
group by c.id, c.title, c.position
order by c.position;
```

## Bir bölümün sayfaları

```sql
select id, position, content, status
from public.pages
where chapter_id = :chapter_id
order by position;
```

## Kullanıcının kütüphanesi

```sql
select s.id, s.title, l.saved_at
from public.library l
join public.stories s on s.id = l.story_id
where l.profile_id = auth.uid()
order by l.saved_at desc;
```

## Kullanıcının okuma ilerlemesi

```sql
select story_id, chapter_id, page_id, progress_percent, updated_at
from public.reading_progress
where profile_id = auth.uid()
order by updated_at desc;
```

## Kategoriye göre hikâyeler

```sql
select s.id, s.title
from public.stories s
join public.story_categories sc on sc.story_id = s.id
join public.categories c on c.id = sc.category_id
where c.slug = :category_slug and s.status = 'published'
order by s.updated_at desc;
```
