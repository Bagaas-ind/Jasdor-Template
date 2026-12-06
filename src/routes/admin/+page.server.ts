import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
};
const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'ready', 'completed', 'cancelled'] as const;

async function getAdmin(locals: App.Locals) {
  if (!locals.supabase) return { user: null, isAdmin: false, db: null };
  const { data: { user } } = await locals.supabase.auth.getUser();
  if (!user) return { user: null, isAdmin: false, db: locals.supabase };
  const { data } = await locals.supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
  return { user, isAdmin: Boolean(data), db: locals.supabase };
}

function slugify(value: string) {
  return value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function uploadImage(db: NonNullable<Awaited<ReturnType<typeof getAdmin>>['db']>, file: FormDataEntryValue | null, folder: 'outlets' | 'products') {
  if (!(file instanceof File) || file.size === 0) return { url: null, error: null };
  if (!IMAGE_TYPES[file.type] || file.size > MAX_IMAGE_SIZE) {
    return { url: null, error: 'Gambar harus JPG, PNG, atau WebP dengan ukuran maksimal 5 MB.' };
  }
  const path = folder + '/' + crypto.randomUUID() + '.' + IMAGE_TYPES[file.type];
  const { error } = await db.storage.from('jasdor-media').upload(path, await file.arrayBuffer(), {
    contentType: file.type,
    cacheControl: '3600',
    upsert: false
  });
  if (error) return { url: null, error: 'Upload gambar gagal: ' + error.message };
  return { url: db.storage.from('jasdor-media').getPublicUrl(path).data.publicUrl, error: null };
}

export const load: PageServerLoad = async ({ locals }) => {
  const { user, isAdmin, db } = await getAdmin(locals);
  if (!user || !isAdmin || !db) return { user, isAdmin, brands: [], outlets: [], products: [], orders: [] };
  const [brands, outlets, products, orders] = await Promise.all([
    db.from('brands').select('id,name,slug').order('name'),
    db.from('outlets').select('id,name,city,district,address,photo_url,verification_status,is_active,whatsapp_number,opening_time,closing_time,brands(name)').order('created_at', { ascending: false }).limit(100),
    db.from('products').select('id,name,price,description,image_url,is_available,brands(name)').order('created_at', { ascending: false }).limit(100),
    db.from('orders').select('id,order_code,customer_name,customer_phone,fulfillment_method,delivery_address,total,status,created_at,outlets(name),order_items(product_name,quantity,unit_price,line_total)').order('created_at', { ascending: false }).limit(50)
  ]);
  return {
    user, isAdmin,
    brands: brands.data ?? [],
    outlets: (outlets.data ?? []).map((row: any) => ({ ...row, brand_name: Array.isArray(row.brands) ? row.brands[0]?.name : row.brands?.name })),
    products: (products.data ?? []).map((row: any) => ({ ...row, brand_name: Array.isArray(row.brands) ? row.brands[0]?.name : row.brands?.name })),
    orders: (orders.data ?? []).map((row: any) => ({ ...row, outlet_name: Array.isArray(row.outlets) ? row.outlets[0]?.name : row.outlets?.name })),
    loadError: [brands.error, outlets.error, products.error, orders.error].filter(Boolean).map((e) => e?.message).join(' | ')
  };
};

export const actions: Actions = {
  login: async ({ request, locals }) => {
    if (!locals.supabase) return fail(503, { error: 'Konfigurasi Supabase belum diisi.' });
    const form = await request.formData();
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    const { error } = await locals.supabase.auth.signInWithPassword({ email, password });
    if (error) return fail(400, { error: 'Email atau password tidak valid.' });
    const { isAdmin } = await getAdmin(locals);
    if (!isAdmin) {
      await locals.supabase.auth.signOut();
      return fail(403, { error: 'Akun ini belum terdaftar sebagai admin JasDor.' });
    }
    throw redirect(303, '/admin');
  },

  logout: async ({ locals }) => {
    if (locals.supabase) await locals.supabase.auth.signOut();
    throw redirect(303, '/admin');
  },

  createOutlet: async ({ request, locals }) => {
    const { isAdmin, db } = await getAdmin(locals);
    if (!isAdmin || !db) return fail(403, { error: 'Akses admin diperlukan.' });
    const form = await request.formData();
    const name = String(form.get('name') ?? '').trim();
    const brand_id = String(form.get('brand_id') ?? '');
    const address = String(form.get('address') ?? '').trim();
    const city = String(form.get('city') ?? '').trim();
    if (!name || (brand_id && !UUID.test(brand_id)) || address.length < 5 || !city) return fail(400, { error: 'Nama outlet, kota, dan alamat valid wajib diisi.' });
    const image = await uploadImage(db, form.get('photo'), 'outlets');
    if (image.error) return fail(400, { error: image.error });
    const slug = slugify(name) + '-' + crypto.randomUUID().slice(0, 8);
    const { error } = await db.from('outlets').insert({
      name, slug, brand_id: brand_id || null, address, city,
      district: String(form.get('district') ?? '').trim() || null,
      photo_url: image.url || String(form.get('photo_url') ?? '').trim() || null,
      whatsapp_number: String(form.get('whatsapp_number') ?? '').replace(/\D/g, '') || null,
      opening_time: String(form.get('opening_time') ?? '') || null,
      closing_time: String(form.get('closing_time') ?? '') || null,
      verification_status: 'needs_review'
    });
    if (error) return fail(400, { error: 'Gagal menyimpan outlet: ' + error.message });
    return { success: 'Outlet berhasil ditambahkan. Periksa kembali status verifikasinya.' };
  },

  updateOutlet: async ({ request, locals }) => {
    const { isAdmin, db } = await getAdmin(locals);
    if (!isAdmin || !db) return fail(403, { error: 'Akses admin diperlukan.' });
    const form = await request.formData();
    const id = String(form.get('id') ?? '');
    const name = String(form.get('name') ?? '').trim();
    const city = String(form.get('city') ?? '').trim();
    const address = String(form.get('address') ?? '').trim();
    if (!UUID.test(id) || !name || !city || address.length < 5) return fail(400, { error: 'Data outlet tidak valid.' });
    const image = await uploadImage(db, form.get('photo'), 'outlets');
    if (image.error) return fail(400, { error: image.error });
    const updates: Record<string, unknown> = {
      name, city, address,
      district: String(form.get('district') ?? '').trim() || null,
      whatsapp_number: String(form.get('whatsapp_number') ?? '').replace(/\D/g, '') || null,
      opening_time: String(form.get('opening_time') ?? '') || null,
      closing_time: String(form.get('closing_time') ?? '') || null,
      verification_status: String(form.get('verification_status') ?? 'needs_review'),
      is_active: form.get('is_active') === 'on'
    };
    if (image.url) updates.photo_url = image.url;
    const { error } = await db.from('outlets').update(updates).eq('id', id);
    if (error) return fail(400, { error: 'Gagal memperbarui outlet: ' + error.message });
    return { success: 'Perubahan outlet berhasil disimpan.' };
  },

  deleteOutlet: async ({ request, locals }) => {
    const { isAdmin, db } = await getAdmin(locals);
    if (!isAdmin || !db) return fail(403, { error: 'Akses admin diperlukan.' });
    const form = await request.formData();
    const id = String(form.get('id') ?? '');
    if (!UUID.test(id)) return fail(400, { error: 'ID outlet tidak valid.' });
    const { error } = await db.from('outlets').delete().eq('id', id);
    if (error) return fail(400, { error: 'Gagal menghapus outlet: ' + error.message });
    return { success: 'Outlet berhasil dihapus.' };
  },

  createProduct: async ({ request, locals }) => {
    const { isAdmin, db } = await getAdmin(locals);
    if (!isAdmin || !db) return fail(403, { error: 'Akses admin diperlukan.' });
    const form = await request.formData();
    const name = String(form.get('name') ?? '').trim();
    const brand_id = String(form.get('brand_id') ?? '');
    const price = Number(form.get('price'));
    if (!name || !UUID.test(brand_id) || !Number.isSafeInteger(price) || price < 0) return fail(400, { error: 'Nama, brand, dan harga valid wajib diisi.' });
    const image = await uploadImage(db, form.get('photo'), 'products');
    if (image.error) return fail(400, { error: image.error });
    const slug = slugify(name) + '-' + crypto.randomUUID().slice(0, 8);
    const { error } = await db.from('products').insert({
      name, slug, brand_id, price,
      description: String(form.get('description') ?? '').trim(),
      image_url: image.url || String(form.get('image_url') ?? '').trim() || null,
      is_available: true, source_note: 'Diinput melalui dashboard admin',
      price_verified_at: new Date().toISOString()
    });
    if (error) return fail(400, { error: 'Gagal menyimpan produk: ' + error.message });
    return { success: 'Produk berhasil ditambahkan.' };
  },

  updateProduct: async ({ request, locals }) => {
    const { isAdmin, db } = await getAdmin(locals);
    if (!isAdmin || !db) return fail(403, { error: 'Akses admin diperlukan.' });
    const form = await request.formData();
    const id = String(form.get('id') ?? '');
    const name = String(form.get('name') ?? '').trim();
    const price = Number(form.get('price'));
    if (!UUID.test(id) || !name || !Number.isSafeInteger(price) || price < 0) return fail(400, { error: 'Data produk atau harga tidak valid.' });
    const image = await uploadImage(db, form.get('photo'), 'products');
    if (image.error) return fail(400, { error: image.error });
    const updates: Record<string, unknown> = {
      name, price, description: String(form.get('description') ?? '').trim(),
      is_available: form.get('is_available') === 'on',
      price_verified_at: new Date().toISOString()
    };
    if (image.url) updates.image_url = image.url;
    const { error } = await db.from('products').update(updates).eq('id', id);
    if (error) return fail(400, { error: 'Gagal memperbarui produk: ' + error.message });
    return { success: 'Perubahan menu berhasil disimpan.' };
  },

  deleteProduct: async ({ request, locals }) => {
    const { isAdmin, db } = await getAdmin(locals);
    if (!isAdmin || !db) return fail(403, { error: 'Akses admin diperlukan.' });
    const form = await request.formData();
    const id = String(form.get('id') ?? '');
    if (!UUID.test(id)) return fail(400, { error: 'ID produk tidak valid.' });
    const { error } = await db.from('products').delete().eq('id', id);
    if (error) return fail(400, { error: 'Gagal menghapus produk: ' + error.message });
    return { success: 'Produk berhasil dihapus.' };
  },

  updateOrderStatus: async ({ request, locals }) => {
    const { isAdmin, db } = await getAdmin(locals);
    if (!isAdmin || !db) return fail(403, { error: 'Akses admin diperlukan.' });
    const form = await request.formData();
    const id = String(form.get('id') ?? '');
    const status = String(form.get('status') ?? '');
    if (!UUID.test(id) || !ORDER_STATUSES.includes(status as typeof ORDER_STATUSES[number])) return fail(400, { error: 'Status pesanan tidak valid.' });
    const { error } = await db.from('orders').update({ status }).eq('id', id);
    if (error) return fail(400, { error: 'Gagal memperbarui status pesanan: ' + error.message });
    return { success: 'Status pesanan berhasil diperbarui.' };
  }
};
