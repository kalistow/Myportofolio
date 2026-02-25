
// Supabase Configuration
const SUPABASE_URL = 'https://afaycngrkqkncwphqjff.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFmYXljbmdya3FrbmN3cGhxamZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg3MTk2MzUsImV4cCI6MjA4NDI5NTYzNX0.SF4f2XHy52sgpcekv0VfZ3TxieG9ESBf4Xsf5KnZvKk';

// Initialize the client
const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

console.log('Supabase initialized');
