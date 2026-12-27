// Centralised, typed access to environment variables.
// Only VITE_-prefixed variables are available in the browser bundle.
export const env = {
  appName: import.meta.env.VITE_APP_NAME ?? 'LessonLeaf Book Studio',
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL ?? '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY ?? '',
  get supabaseConfigured() {
    return Boolean(this.supabaseUrl && this.supabaseAnonKey);
  },
} as const;
