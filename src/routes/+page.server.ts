import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { createClient } from '@supabase/supabase-js';
import { env as privateEnv } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';

export const load: PageServerLoad = async () => {
  const url = publicEnv.PUBLIC_SUPABASE_URL;
  const key = publicEnv.PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return { configured: false, connected: false, brands: [], outlets: [], products: [] };

  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const [brands, outlets, products] = await Promise.all([
    db.from('brands').select('id,slug,name,logo_url').eq('is_active', true).order('sort_order'),
    db.from('outlets').select('id,name,province,city,district,address,latitude,longitude,photo_url,gallery_urls,map_url,opening_note,whatsapp_number,verification_status,opening_time,closing_time,brand:brands(slug)').eq('is_active', true).limit(1000),
    db.from('products').select('id,name,description,image_url,price,category:categories(name),brand:brands!inner(slug)').eq('is_available', true).limit(500)
  ]);
  const hasError = Boolean(brands.error || outlets.error || products.error);
  return {
    configured: true,
    connected: !hasError,
    brands: brands.data ?? [],
    outlets: hasError ? [] : (outlets.data ?? []).map((row: any) => ({ ...row, brand_id: row.brand?.slug ?? null })),
    products: hasError ? [] : (products.data ?? []).map((row: any) => ({ ...row, brand_id: row.brand?.slug, category: row.category?.name ?? 'Kopi' }))
  };
};

export const actions: Actions = {
  createOrder: async ({ request }) => {
    const form = await request.formData();
    const outletId = String(form.get('outlet_id') ?? '');
    const customerName = String(form.get('customer_name') ?? '').trim();
    const customerPhone = String(form.get('customer_phone') ?? '').trim();
    const fulfillment = String(form.get('fulfillment_method') ?? 'pickup');
    const address = String(form.get('delivery_address') ?? '').trim();
    const note = String(form.get('customer_note') ?? '').trim();
    let items: Array<{ product_id: string; quantity: number }>;
    try {
      const parsed = JSON.parse(String(form.get('items') ?? '[]'));
      if (!Array.isArray(parsed) || parsed.length < 1 || parsed.length > 30) throw new Error();
      items = parsed.map((item: any) => ({
        product_id: String(item.id ?? ''),
        quantity: Number(item.qty)
      }));
      if (items.some(item => !/^[0-9a-f-]{36}$/i.test(item.product_id) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20)) throw new Error();
    } catch {
      return fail(400, { orderError: 'Keranjang tidak valid. Silakan periksa kembali menu.' });
    }
    if (!/^[0-9a-f-]{36}$/i.test(outletId)) return fail(400, { orderError: 'Pilih outlet yang valid terlebih dahulu.' });
    if (customerName.length < 2 || customerName.length > 100) return fail(400, { orderError: 'Nama pelanggan wajib diisi (2–100 karakter).' });
    if (customerPhone.replace(/\D/g, '').length < 8 || customerPhone.replace(/\D/g, '').length > 16) return fail(400, { orderError: 'Nomor WhatsApp pelanggan tidak valid.' });
    if (!['pickup', 'delivery'].includes(fulfillment)) return fail(400, { orderError: 'Metode pemesanan tidak valid.' });
    if (fulfillment === 'delivery' && address.length < 8) return fail(400, { orderError: 'Alamat pengiriman wajib diisi.' });

    const supabaseUrl = publicEnv.PUBLIC_SUPABASE_URL;
    const serviceKey = privateEnv.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) return fail(503, { orderError: 'Checkout database belum dikonfigurasi oleh admin.' });
    const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await db.rpc('create_public_order', {
      p_outlet_id: outletId,
      p_customer_name: customerName,
      p_customer_phone: customerPhone,
      p_fulfillment_method: fulfillment,
      p_delivery_address: address || null,
      p_customer_note: note || null,
      p_items: items,
      p_default_whatsapp_number: publicEnv.PUBLIC_DEFAULT_WHATSAPP_NUMBER || null
    });
    if (error || !data?.[0]) return fail(400, { orderError: error?.message || 'Pesanan belum dapat diproses. Periksa outlet, menu, dan konfigurasi WhatsApp.' });
    const order = data[0];
    const lines = (order.items ?? []).map((item: any) => `• ${item.product_name} x${item.quantity} — Rp ${Number(item.line_total).toLocaleString('id-ID')}`).join('\n');
    const text = [
      'Halo, saya ingin konfirmasi pesanan JasDor.',
      `Kode pesanan: ${order.order_code}`,
      `Nama: ${customerName}`,
      `No. pelanggan: ${customerPhone}`,
      `Metode: ${fulfillment === 'pickup' ? 'Ambil sendiri' : 'Delivery'}`,
      fulfillment === 'delivery' ? `Alamat: ${address}` : '',
      '',
      lines,
      `Total: Rp ${Number(order.total).toLocaleString('id-ID')}`,
      note ? `Catatan: ${note}` : '',
      '',
      'Mohon konfirmasi ketersediaan dan instruksi pembayaran. Terima kasih.'
    ].filter(Boolean).join('\n');
    throw redirect(303, `https://wa.me/${order.whatsapp_number}?text=${encodeURIComponent(text)}`);
  }
};
