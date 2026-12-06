import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

async function getAdmin(locals: App.Locals) {
  if (!locals.supabase) return { user: null, isAdmin: false };
  const { data: { user } } = await locals.supabase.auth.getUser();
  if (!user) return { user: null, isAdmin: false };
  const { data } = await locals.supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
  return { user, isAdmin: Boolean(data) };
}

export const load: PageServerLoad = async ({ locals }) => {
  const { user, isAdmin } = await getAdmin(locals);
  if (!user || !isAdmin) return { user, isAdmin, brands: [], outlets: [], products: [] };
  const [brands, outlets, products] = await Promise.all([
    locals.supabase.from('brands').select('id,name,slug').order('name'),
    locals.supabase.from('outlets').select('id,name,city,district,address,verification_status,is_active,brands(name)').order('created_at', { ascending: false }).limit(100),
    locals.supabase.from('products').select('id,name,price,is_available,brands(name)').order('created_at', { ascending: false }).limit(100)
  ]);
  return { user, isAdmin, brands: brands.data ?? [], outlets: outlets.data ?? [], products: products.data ?? [] };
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
    const { isAdmin } = await getAdmin(locals);
    if (!isAdmin) return fail(403, { error: 'Akses admin diperlukan.' });
    const form = await request.formData();
    const name = String(form.get('name') ?? '').trim();
    const brand_id = String(form.get('brand_id') ?? '');
    const address = String(form.get('address') ?? '').trim();
    const city = String(form.get('city') ?? '').trim();
    if (!name || !brand_id || !address || !city) return fail(400, { error: 'Nama outlet, brand, kota, dan alamat wajib diisi.' });
    const slug = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36);
    const { error } = await locals.supabase.from('outlets').insert({ name, slug, brand_id, address, city, district: String(form.get('district') ?? '').trim() || null, photo_url: String(form.get('photo_url') ?? '').trim() || null, verification_status: 'needs_review' });
    if (error) return fail(400, { error: 'Gagal menyimpan outlet: ' + error.message });
    return { success: 'Outlet berhasil ditambahkan dan menunggu verifikasi.' };
  },
  createProduct: async ({ request, locals }) => {
    const { isAdmin } = await getAdmin(locals);
    if (!isAdmin) return fail(403, { error: 'Akses admin diperlukan.' });
    const form = await request.formData();
    const name = String(form.get('name') ?? '').trim();
    const brand_id = String(form.get('brand_id') ?? '');
    const price = Number(form.get('price'));
    if (!name || !brand_id || !Number.isSafeInteger(price) || price < 0) return fail(400, { error: 'Nama, brand, dan harga valid wajib diisi.' });
    const slug = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36);
    const { error } = await locals.supabase.from('products').insert({ name, slug, brand_id, price, description: String(form.get('description') ?? '').trim(), image_url: String(form.get('image_url') ?? '').trim() || null, is_available: true, source_note: 'Diinput melalui dashboard admin' });
    if (error) return fail(400, { error: 'Gagal menyimpan produk: ' + error.message });
    return { success: 'Produk berhasil ditambahkan.' };
  }
};