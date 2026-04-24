-- Запустите этот SQL в Supabase Dashboard → SQL Editor

-- Таблица товаров
create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sku text,
  barcode text unique not null,
  qty integer not null default 0,
  unit text default 'шт',
  created_at timestamptz default now()
);

-- Таблица операций (приёмка / отгрузка / инвентаризация)
create table operations (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('receive','ship','inventory')),
  user_name text not null,
  created_at timestamptz default now()
);

-- Строки операции
create table operation_items (
  id uuid primary key default gen_random_uuid(),
  operation_id uuid references operations(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  qty integer not null,
  qty_before integer,
  qty_after integer
);

-- Разрешить чтение и запись без авторизации (для простоты)
alter table products enable row level security;
alter table operations enable row level security;
alter table operation_items enable row level security;

create policy "allow all" on products for all using (true) with check (true);
create policy "allow all" on operations for all using (true) with check (true);
create policy "allow all" on operation_items for all using (true) with check (true);

-- Тестовые товары (опционально, можно удалить)
insert into products (name, sku, barcode, qty) values
  ('Кроссовки Nike Run', 'NK-RUN-42', '4607025801820', 24),
  ('Футболка базовая белая', 'TS-WHT-M', '4680017627040', 7),
  ('Джинсы slim fit', 'JN-SLM-32', '4603023014528', 0),
  ('Куртка зимняя', 'JKT-WNT-L', '4620018415901', 15),
  ('Рюкзак городской', 'BAG-CTY-1', '4607153200129', 3);
