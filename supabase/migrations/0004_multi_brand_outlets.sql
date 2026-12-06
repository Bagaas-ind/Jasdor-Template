-- JasDor multi-brand outlet model.
-- A JasDor service outlet can offer products from all supported brands.
alter table public.outlets alter column brand_id drop not null;

-- Atomic, server-only order creation. The browser must never call this RPC directly.
create or replace function public.create_public_order(
  p_outlet_id uuid,
  p_customer_name text,
  p_customer_phone text,
  p_fulfillment_method text,
  p_delivery_address text,
  p_customer_note text,
  p_items jsonb,
  p_default_whatsapp_number text default null
)
returns table(order_code text, whatsapp_number text, total integer, items jsonb)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_outlet public.outlets%rowtype;
  v_order_code text;
  v_whatsapp text;
  v_subtotal integer := 0;
  v_total integer := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_order_id uuid;
  v_items jsonb;
begin
  if p_customer_name is null or length(trim(p_customer_name)) < 2 or length(p_customer_name) > 100 then
    raise exception 'Nama pelanggan tidak valid.';
  end if;
  if p_customer_phone is null or length(regexp_replace(p_customer_phone, '[^0-9]', '', 'g')) < 8
     or length(regexp_replace(p_customer_phone, '[^0-9]', '', 'g')) > 16 then
    raise exception 'Nomor telepon tidak valid.';
  end if;
  if p_fulfillment_method not in ('pickup','delivery') then
    raise exception 'Metode pemesanan tidak valid.';
  end if;
  if p_fulfillment_method = 'delivery' and (p_delivery_address is null or length(trim(p_delivery_address)) < 8) then
    raise exception 'Alamat pengiriman wajib diisi.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 30 then
    raise exception 'Keranjang kosong atau terlalu banyak item.';
  end if;

  select * into v_outlet from public.outlets
  where id = p_outlet_id and is_active = true;
  if not found then raise exception 'Outlet tidak tersedia.'; end if;

  v_whatsapp := coalesce(nullif(regexp_replace(coalesce(v_outlet.whatsapp_number,''), '[^0-9]', '', 'g'), ''),
                         nullif(regexp_replace(coalesce(p_default_whatsapp_number,''), '[^0-9]', '', 'g'), ''));
  if v_whatsapp is null or length(v_whatsapp) < 8 or length(v_whatsapp) > 16 then
    raise exception 'Nomor WhatsApp admin belum dikonfigurasi.';
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    if coalesce(v_item->>'product_id','') !~* '^[0-9a-f-]{36}$' then
      raise exception 'Produk pada keranjang tidak valid.';
    end if;
    v_qty := (v_item->>'quantity')::integer;
    if v_qty < 1 or v_qty > 20 then raise exception 'Jumlah produk tidak valid.'; end if;
    select * into v_product from public.products
      where id = (v_item->>'product_id')::uuid and is_available = true;
    if not found then
      raise exception 'Produk tidak tersedia pada katalog JasDor.';
    end if;
    v_subtotal := v_subtotal + (v_product.price * v_qty);
  end loop;

  v_total := v_subtotal;
  v_order_code := 'JD-' || to_char(now() at time zone 'utc','YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));

  insert into public.orders(order_code,outlet_id,customer_name,customer_phone,fulfillment_method,delivery_address,customer_note,subtotal,service_fee,delivery_fee,total)
  values(v_order_code,p_outlet_id,trim(p_customer_name),trim(p_customer_phone),p_fulfillment_method,
    nullif(trim(coalesce(p_delivery_address,'')),''),nullif(trim(coalesce(p_customer_note,'')),''),v_subtotal,0,0,v_total)
  returning id into v_order_id;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    select * into v_product from public.products where id = (v_item->>'product_id')::uuid;
    insert into public.order_items(order_id,product_id,product_name,quantity,unit_price,line_total)
    values(v_order_id,v_product.id,v_product.name,v_qty,v_product.price,v_product.price*v_qty);
  end loop;

  select coalesce(jsonb_agg(jsonb_build_object(
    'product_name',oi.product_name,'quantity',oi.quantity,'unit_price',oi.unit_price,'line_total',oi.line_total
  ) order by oi.created_at), '[]'::jsonb)
  into v_items from public.order_items oi where oi.order_id = v_order_id;

  return query select v_order_code,v_whatsapp,v_total,v_items;
end;
$$;

revoke all on function public.create_public_order(uuid,text,text,text,text,text,jsonb,text) from public, anon, authenticated;
grant execute on function public.create_public_order(uuid,text,text,text,text,text,jsonb,text) to service_role;

