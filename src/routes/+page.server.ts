import type { PageServerLoad } from './$types';
import { createClient } from '@supabase/supabase-js';
import { env } from '$env/dynamic/public';

export const load: PageServerLoad = async () => {
  const url = env.PUBLIC_SUPABASE_URL;
  const key = env.PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return { connected: false, brands: [], outlets: [], products: [] };

  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const [brands, outlets, products] = await Promise.all([
    db.from('brands').select('id,slug,name,logo_url').eq('is_active', true).order('sort_order'),
    db.from('outlets').select('id,name,city,district,address,photo_url,verification_status,opening_time,closing_time,brand:brands!inner(slug)').eq('is_active', true).limit(100),
    db.from('products').select('id,name,description,image_url,price,brand:brands!inner(slug)').eq('is_available', true).limit(100)
  ]);

  const hasError = Boolean(brands.error || outlets.error || products.error);
  return {
    connected: !hasError,
    brands: brands.data ?? [],
    outlets: (outlets.data ?? []).map((row: any) => ({ ...row, brand_id: row.brand?.slug })),
    products: (products.data ?? []).map((row: any) => ({ ...row, brand_id: row.brand?.slug }))
  };
};