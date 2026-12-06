import { createServerClient } from '@supabase/ssr';
import { env } from '$env/dynamic/public';
import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
  const url = env.PUBLIC_SUPABASE_URL;
  const key = env.PUBLIC_SUPABASE_ANON_KEY;
  if (url && key) {
    event.locals.supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => event.cookies.getAll(),
        setAll: (cookies: Array<{ name: string; value: string; options: any }>) => {
          cookies.forEach(({ name, value, options }) => event.cookies.set(name, value, { ...options, path: '/' }));
        }
      }
    });
  }
  return resolve(event);
};