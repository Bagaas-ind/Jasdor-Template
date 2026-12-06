import type { PageServerLoad } from './$types';
import { createClient } from '@supabase/supabase-js';
import { env } from '$env/dynamic/public';
export const load: PageServerLoad = async () => {
 const url=env.PUBLIC_SUPABASE_URL, key=env.PUBLIC_SUPABASE_ANON_KEY;
 if(!url || !key) return {connected:false,brands:[],outlets:[],products:[]};
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const [b,o,p]=await Promise.all([
  db.from('brands').select('id,slug,name,logo_url').eq('is_active',true).order('sort_order'),
  db.from('outlets').select('id,brand_id,name,city,district,address,photo_url,verification_status,opening_time,closing_time').eq('is_active',true).limit(100),
  db.from('products').select('id,brand_id,name,description,image_url,price').eq('is_available',true).limit(100)
 ]);
 return {connected:!b.error&&!o.error&&!p.error,brands:b.data??[],outlets:o.data??[],products:p.data??[]};
};